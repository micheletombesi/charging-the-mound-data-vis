"""Convert the project Excel dataset to JSON for D3.
Usage: python preprocess_simple.py input.xlsx -o public/data/events_1.json
Requires: openpyxl
"""

import argparse
import json
import re
from hashlib import sha256
from pathlib import Path
from urllib.parse import urlsplit
from openpyxl import load_workbook

SHEET = "Mound-chargings"
URL_PATTERN = re.compile(r"https?://[^\s<>\"']+", re.IGNORECASE)


def clean_text(value):
    return (value or "").strip() or None


def hyperlink(cell):
    return cell.hyperlink.target if cell.hyperlink else None


def web_url(value):
    # Keep only valid HTTP(S) links.
    value = clean_text(value)
    if value and not any(c.isspace() for c in value):
        parts = urlsplit(value)
        if parts.scheme in {"http", "https"} and parts.hostname:
            return value
    return None


def notes_sources(notes, link):
    # Deduplicate URLs while retaining their origins and order.
    sources = {}
    for url in URL_PATTERN.findall(notes or ""):
        url = url.rstrip(".,;!?")
        while url.endswith(")") and url.count(")") > url.count("("):
            url = url[:-1]
        if web_url(url):
            sources[url] = ["notesText"]
    link = web_url(link)
    if link:
        sources.setdefault(link, []).append("notesHyperlink")
    return [{"url": url, "origins": origins} for url, origins in sources.items()]


def team_id(label):
    if label is None or label.lower() in {"n/a", "umpire"}:
        return None
    return label.lower().replace(" ", "-")


def preprocess(path):
    # 1. Data extraction: the first nine columns have a known structure.
    workbook = load_workbook(path, data_only=True)
    events, teams = [], {}
    try:
        for row, cells in enumerate(workbook[SHEET].iter_rows(min_row=2, max_col=9), 2):
            if all(cell.value is None for cell in cells):
                continue
            url, date, charger, pitcher, c_team, p_team, notes, a, b = cells

            # 2. Data cleaning: normalize text, dates, teams and missing values.
            event_date = date.value.date().isoformat()
            charger_name = clean_text(charger.value)
            pitcher_name = clean_text(pitcher.value)
            charger_team = clean_text(c_team.value)
            pitcher_team = clean_text(p_team.value)
            note_text = clean_text(notes.value)
            charger_id = team_id(charger_team)
            pitcher_id = team_id(pitcher_team)

            # Non-player chargers are retained, but do not become team nodes.
            role = None
            if charger_team == "umpire":
                role = "umpire"
            elif (event_date, charger_name, pitcher_name, charger_team) == (
                "1995-09-28", "John Murray", "Randy Myers", "n/a"
            ):
                role = "spectator"

            # 3. Data transformation: collect unique teams and event records.
            for identifier, label in [(charger_id, charger_team), (pitcher_id, pitcher_team)]:
                if identifier is not None:
                    teams[identifier] = label

            events.append({
                "eventId": f"mound-{row:04d}",
                "sourceRow": row,
                "date": event_date,
                "chargerName": charger_name,
                "chargerRole": role,
                "chargerTeamId": charger_id,
                "pitcherName": pitcher_name,
                "pitcherTeamId": pitcher_id,
                "notes": note_text,
                "primaryUrl": web_url(hyperlink(url)) or web_url(url.value),
                "additionalSources": notes_sources(note_text, hyperlink(notes)),
                "sourceValues": {"A": int(a.value), "B": int(b.value)},
            })
    finally:
        workbook.close()

    return {
        "source": {
            "workbook": path.name,
            "sheet": SHEET,
            "snapshotId": sha256(path.read_bytes()).hexdigest(),
        },
        "teams": [{"teamId": key, "label": teams[key]} for key in sorted(teams)],
        "events": sorted(events, key=lambda e: (e["date"], e["sourceRow"])),
        "corrections": [],
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Convert Excel events to JSON.")
    parser.add_argument("workbook", type=Path)
    parser.add_argument("-o", "--output", type=Path, default=Path("public/data/events_1_simple.json"))
    args = parser.parse_args()
    if args.workbook.resolve() == args.output.resolve():
        parser.error("Input and output must be different files.")
    data = preprocess(args.workbook)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(data, ensure_ascii=False, indent=2, allow_nan=False) + "\n", encoding="utf-8")
    print(f"Saved {len(data['events'])} events and {len(data['teams'])} teams to {args.output}")
