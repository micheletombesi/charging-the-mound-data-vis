"""Convert the project Excel dataset to JSON for D3.
Usage: python scripts/preprocess_simple.py input.xlsx -o public/data/events_1_simple.json
Requires: openpyxl
"""

import argparse#per poter lanciare lo script da terminale con parametri
import json
import re #per le regular expressions (trovare URL nel testo)
from hashlib import sha256#ELIMINARE
from pathlib import Path
from urllib.parse import urlsplit #divide URL in componenti
from openpyxl import load_workbook #per aprire file e collegamenti ipertestuali

SHEET = "Mound-chargings" #usiamo solo questo foglio
URL_PATTERN = re.compile(r"https?://[^\s<>\"']+", re.IGNORECASE)


def clean_text(value):
    return (value or "").strip() or None #elimina spazi superflui prima o dopo le parole


def hyperlink(cell): #verifica se la cella ha un hyperlink o meno
    return cell.hyperlink.target if cell.hyperlink else None


def web_url(value):
    # Keep only valid HTTP(S) links
    value = clean_text(value)
    if value and not any(c.isspace() for c in value):
        parts = urlsplit(value)
        if parts.scheme in {"http", "https"} and parts.hostname:
            return value
    return None


def notes_sources(notes, link):
    # Deduplicate URLs while retaining their origins and order.
    # due fonti distinte: notes e link(collegamento ipertestuale che gestisce in modo distinto in un dizionario: sources)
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
    return [{"url": url, "origins": origins} for url, origins in sources.items()]#da dizionario a lista tramite list comprehension


def team_id(label): #crea id a partire dal nome della squadra
    if label is None or label.lower() in {"n/a", "umpire"}:
        return None
    return label.lower().replace(" ", "-") #sostituisce spazi con trattini


def preprocess(path):
    # 1. Data extraction: the data has a known structure.
    workbook = load_workbook(path, data_only=True)
    events, teams = [], {} #lista eventi, dizionario team(almeno usiamo id squadre come chiave e non ripetiamo)
    try:
        for row, cells in enumerate(workbook[SHEET].iter_rows(min_row=2, max_col=9), 2):#workbook contiene tutti i fogli di lavoro, scelgo SHEET
            if all(cell.value is None for cell in cells):
                continue
            url, date, charger, pitcher, c_team, p_team, notes, a, b = cells#variabili

            # 2. Data cleaning: normalize text, dates, teams and missing values.
            event_date = date.value.date().isoformat() #converte in formato ISO(puo' essere salvato direttamente in JSON)
            charger_name = clean_text(charger.value)
            pitcher_name = clean_text(pitcher.value)
            charger_team = clean_text(c_team.value)
            pitcher_team = clean_text(p_team.value)
            note_text = clean_text(notes.value)
            charger_id = team_id(charger_team) #team id ripesca identificativo squadre
            pitcher_id = team_id(pitcher_team)
            #abbiamo sia nome normalizzato (identificativo), senza spazi e tutto in minuscolo,(restituito da team_id) sia il nome originale charger_team
            # Non-player chargers are retained, but do not become team nodes (decidiamo di lasciare episodi con parti mancanti)
            role = None
            if charger_team == "umpire":
                role = "umpire"#caso dell'arbitro
            elif (event_date, charger_name, pitcher_name, charger_team) == (
                "1995-09-28", "John Murray", "Randy Myers", "n/a"
            ):
                role = "spectator"

            # 3. Data transformation: costruzione dizionario squadre teams
            for identifier, label in [(charger_id, charger_team), (pitcher_id, pitcher_team)]:
                if identifier is not None:
                    teams[identifier] = label
            #costruzione lista eventi (episodi)
            events.append({
                "eventId": f"mound-{row:04d}",
                "sourceRow": row,#riga originale
                "date": event_date,
                "chargerName": charger_name,
                "chargerRole": role,
                "chargerTeamId": charger_id,#gli id delle squadre permettono di collegare gli episodi alle squadre
                "pitcherName": pitcher_name,
                "pitcherTeamId": pitcher_id,
                "notes": note_text,
                "primaryUrl": web_url(hyperlink(url)) or web_url(url.value),#controllo se si tratta di un url o di testo
                "additionalSources": notes_sources(note_text, hyperlink(notes)),
                "sourceValues": {"A": int(a.value), "B": int(b.value)},
            })
    finally:
        workbook.close()
    #costruzione dataset finale
    return {
        "source": {
            "workbook": path.name,
            "sheet": SHEET,
            "snapshotId": sha256(path.read_bytes()).hexdigest(),#hash per identificare da quale versione proviene
        },
        "teams": [{"teamId": key, "label": teams[key]} for key in sorted(teams)],#dizionario squadre diventa lista
        "events": sorted(events, key=lambda e: (e["date"], e["sourceRow"])),
        "corrections": [],
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Convert Excel events to JSON.")#oggetto che interpreta parametri da terminale
    parser.add_argument("workbook", type=Path)
    parser.add_argument("-o", "--output", type=Path, default=Path("public/data/events_1_simple.json"))#specifica file di output
    args = parser.parse_args()
    if args.workbook.resolve() == args.output.resolve():
        parser.error("Input and output must be different files.")
    data = preprocess(args.workbook)
    args.output.parent.mkdir(parents=True, exist_ok=True)#posizione
    args.output.write_text(json.dumps(data, ensure_ascii=False, indent=2, allow_nan=False) + "\n", encoding="utf-8")#serializza dizionario
    #Python rendendolo un JSON
    print(f"Saved {len(data['events'])} events and {len(data['teams'])} teams to {args.output}")
