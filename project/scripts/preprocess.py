"""Convert the Mound-chargings worksheet into the event data used by D3.

Usage:
    python scripts/preprocess.py input.xlsx --output public/data/events.json

Dependency:
    python -m pip install openpyxl

The script normalizes formats and missing values, but does not apply historical
corrections to source dates, names, or team labels.
"""

import argparse
from collections import Counter
from datetime import date, datetime
from hashlib import sha256
from io import BytesIO
import json
from pathlib import Path
import re
from tempfile import NamedTemporaryFile
from urllib.parse import urlsplit
from zipfile import BadZipFile

from openpyxl import load_workbook
from openpyxl.utils.exceptions import InvalidFileException


SHEET_NAME = "Mound-chargings"
HEADERS = (
    "URL", "Date", "Batter/charger", "Pitcher", "B/C team",
    "P team", "Notes", "A", "B",
)
URL_PATTERN = re.compile(r"https?://[^\s<>\"']+", re.IGNORECASE)
MISSING_TEAM_VALUES = {"n/a", "umpire"}


def extract_rows(workbook_bytes):
    """Read worksheet values and Excel hyperlinks before closing the workbook."""
    workbook = load_workbook(BytesIO(workbook_bytes), data_only=True)
    try:
        if SHEET_NAME not in workbook.sheetnames:
            raise ValueError(f"Missing worksheet: {SHEET_NAME}")
        sheet = workbook[SHEET_NAME]
        columns = {
            cell.value.strip(): cell.column - 1
            for cell in sheet[1]
            if isinstance(cell.value, str)
        }
        missing = [header for header in HEADERS if header not in columns]
        if missing:
            raise ValueError(f"Missing columns in {SHEET_NAME}: {', '.join(missing)}")

        rows = []
        for row_number, cells in enumerate(sheet.iter_rows(min_row=2), start=2):
            fields = {header: cells[columns[header]] for header in HEADERS}
            values = {header: cell.value for header, cell in fields.items()}
            if all(value is None for value in values.values()):
                continue
            links = {
                header: fields[header].hyperlink.target
                if fields[header].hyperlink else None
                for header in ("URL", "Notes")
            }
            rows.append((row_number, values, links))

        if not rows:
            raise ValueError(f"No records found in {SHEET_NAME}")
        return rows
    finally:
        workbook.close()


def clean_text(value):
    if value is None:
        return None
    if not isinstance(value, str):
        raise ValueError(f"Expected text, got {value!r}")
    return value.strip() or None


def clean_date(value):
    if isinstance(value, datetime):
        value = value.date()
    if isinstance(value, date):
        return value.isoformat()
    if isinstance(value, str) and re.fullmatch(r"\d{4}-\d{2}-\d{2}", value.strip()):
        return date.fromisoformat(value.strip()).isoformat()
    raise ValueError(f"Invalid or missing date: {value!r}")


def clean_score(value):
    if value is None:
        return None
    if type(value) in (int, float) and value in range(6):
        return int(value)
    raise ValueError(f"Expected an integer between 0 and 5 for A/B, got {value!r}")


def web_url(value):
    value = clean_text(value)
    if value is None or any(char.isspace() for char in value):
        return None
    try:
        parts = urlsplit(value)
        if parts.scheme in {"http", "https"} and parts.hostname:
            return value
    except ValueError:
        pass
    return None


def notes_sources(notes, hyperlink):
    """Keep one entry per URL and record where it appeared in the workbook."""
    links = {}
    for match in URL_PATTERN.finditer(notes or ""):
        candidate = match.group().rstrip(".,;!?")
        while candidate.endswith(")") and candidate.count(")") > candidate.count("("):
            candidate = candidate[:-1]
        url = web_url(candidate)
        if url is not None:
            links.setdefault(url, ["notesText"])

    url = web_url(hyperlink)
    if url is not None:
        links.setdefault(url, []).append("notesHyperlink")

    return [{"url": url, "origins": origins} for url, origins in links.items()]


def team_id(label):
    """Represent missing/role-only values as null, not as graph nodes."""
    if label is None or label.casefold() in MISSING_TEAM_VALUES:
        return None
    identifier = re.sub(r"[^a-z0-9]+", "-", label.casefold()).strip("-")
    if not identifier:
        raise ValueError(f"Cannot create a team ID from {label!r}")
    return identifier


def clean_event(row_number, values, links):
    """Normalize one event without changing its original historical attribution."""
    event_id = f"mound-{row_number:04d}"
    event_date = clean_date(values["Date"])
    charger = clean_text(values["Batter/charger"])
    pitcher = clean_text(values["Pitcher"])
    charger_team = clean_text(values["B/C team"])
    pitcher_team = clean_text(values["P team"])
    notes = clean_text(values["Notes"])

    if charger is None or pitcher is None:
        raise ValueError("Missing charger or pitcher name")

    charger_role = None
    if charger_team is not None and charger_team.casefold() == "umpire":
        charger_role = "umpire"
    elif (event_date, charger, pitcher, charger_team) == (
        "1995-09-28", "John Murray", "Randy Myers", "n/a"
    ):
        charger_role = "spectator"

    event = {
        "eventId": event_id,
        "sourceRow": row_number,
        "date": event_date,
        "chargerName": charger,
        "chargerRole": charger_role,
        "chargerTeamId": team_id(charger_team),
        "pitcherName": pitcher,
        "pitcherTeamId": team_id(pitcher_team),
        "notes": notes,
        "primaryUrl": web_url(links["URL"]) or web_url(values["URL"]),
        "additionalSources": notes_sources(notes, links["Notes"]),
        "sourceValues": {key: clean_score(values[key]) for key in ("A", "B")},
    }
    return event, (charger_team, pitcher_team)


def transform(rows, workbook_name, snapshot_id):
    """Build the event table and team dictionary for D3."""
    events, teams = [], {}
    for row_number, values, links in rows:
        try:
            event, labels = clean_event(row_number, values, links)
            for identifier, label in zip(
                (event["chargerTeamId"], event["pitcherTeamId"]), labels
            ):
                if identifier is not None and teams.setdefault(identifier, label) != label:
                    raise ValueError(f"Conflicting team labels for {identifier!r}")
        except ValueError as error:
            raise ValueError(f"{SHEET_NAME} row {row_number}: {error}") from error
        events.append(event)

    return {
        "source": {
            "workbook": workbook_name,
            "sheet": SHEET_NAME,
            "snapshotId": snapshot_id,
        },
        "teams": [
            {"teamId": identifier, "label": teams[identifier]}
            for identifier in sorted(teams)
        ],
        "events": sorted(events, key=lambda event: (event["date"], event["sourceRow"])),
        "corrections": [],  # Keep the existing JSON schema; no corrections are applied.
    }


def summarize(dataset):
    """Validate references and compute the graph totals for the CLI report."""
    team_ids = {team["teamId"] for team in dataset["teams"]}
    event_ids, graph_teams = set(), set()
    edges = Counter()
    for event in dataset["events"]:
        event_id = event["eventId"]
        if event_id in event_ids:
            raise ValueError(f"Duplicate event ID: {event_id}")
        event_ids.add(event_id)
        charger, pitcher = event["chargerTeamId"], event["pitcherTeamId"]
        if any(team is not None and team not in team_ids for team in (charger, pitcher)):
            raise ValueError(f"Unknown team ID in {event_id}")
        if charger is not None and pitcher is not None:
            edges[tuple(sorted((charger, pitcher)))] += 1
            graph_teams.update((charger, pitcher))
    return len(event_ids), sum(edges.values()), len(graph_teams), len(edges)


def write_json(dataset, output):
    """Replace the output file only after the JSON has been written."""
    output.parent.mkdir(parents=True, exist_ok=True)
    temp = NamedTemporaryFile(mode="w", encoding="utf-8", dir=output.parent, delete=False)
    temp_path = Path(temp.name)
    try:
        with temp as stream:
            json.dump(dataset, stream, ensure_ascii=False, indent=2, allow_nan=False)
            stream.write("\n")
        temp_path.replace(output)
    finally:
        temp_path.unlink(missing_ok=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("workbook", type=Path, help="Path to the source workbook")
    parser.add_argument("-o", "--output", type=Path, default=Path("public/data/events_1.json"))
    args = parser.parse_args()
    try:
        if args.workbook.resolve() == args.output.resolve():
            raise ValueError("The output path must differ from the input workbook path")
        contents = args.workbook.read_bytes()
        dataset = transform(
            extract_rows(contents), args.workbook.name, sha256(contents).hexdigest()
        )
        events, graph_events, teams, pairs = summarize(dataset)
        write_json(dataset, args.output)
    except (OSError, ValueError, BadZipFile, InvalidFileException) as error:
        parser.exit(1, f"Preprocessing failed: {error}\n")
    print(
        f"Saved {args.output}: {events} events, {graph_events} graph events, "
        f"{teams} nodes, {pairs} undirected edges."
    )


if __name__ == "__main__":
    main()
