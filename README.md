# Charging the Mound: Exploring Baseball Confrontations Through Time and Networks

An interactive data visualization of documented charging-the-mound incidents in Major League Baseball (MLB).

**Academic project** · Models and Algorithms for Data Visualization · University of Perugia

## Overview

*Charging the mound* refers to confrontations in which a batter or another participant advances toward the pitcher's mound to confront the pitcher. The project explores these documented episodes from two complementary perspectives: **when they occurred** and **which teams were involved**.

The application combines a weighted team network, an annual timeline and a contextual details panel. It is designed for sports journalists, commentators, analysts, baseball history researchers and fans who want to move between historical patterns and individual documented episodes.

## What you can explore

- Identify years with the highest number of documented episodes.
- Find the teams most involved in inter-team incidents and the pairs with the most shared episodes.
- Explore a team's opponents and its historical distribution of episodes.
- Verify whether two known teams have documented incidents, both in the complete archive and within a selected period.
- Inspect individual episodes, their participants and roles, notes and available source links.

## Run locally

The application runs entirely in the browser. No Node.js installation, build step or application backend is required. The preprocessed dataset is included in the repository.

1. Clone the repository:

   ```bash
   git clone https://github.com/micheletombesi/charging-the-mound-data-vis.git
   cd charging-the-mound-data-vis/project
   ```

2. Start a local HTTP server using Python 3:

   ```bash
   python -m http.server 8000
   ```

   Use `python3` instead of `python` if required by your system.

3. Open [http://localhost:8000](http://localhost:8000) in a modern browser.

Alternatively, open the `project` folder in Visual Studio Code and launch `index.html` using the Live Server extension.

An internet connection is required to load D3.js from its CDN. Do not open the HTML file directly using a `file://` URL, since the application uses JavaScript modules and loads a local JSON file.

## Interactive dashboard

| View | What it shows |
| --- | --- |
| **Network View** | A weighted, undirected team network. Each node represents a team; each edge represents at least one documented inter-team episode. Node size encodes weighted degree (total inter-team involvement), and edge thickness encodes the number of shared episodes. |
| **Timeline** | Annual episode counts across the full archive. When a team or pair is selected, stacked bars distinguish contextual episodes from the remaining episodes. |
| **Details Panel** | Numerical summaries, ranked horizontal bars, opponent rankings, role counts and chronological episode records with available documentary sources. |

Select a year or interval in the timeline by brushing or entering its bounds. Click a node or edge to explore a team or relationship, or use **Find team** and **Find relation** to search directly. The network also supports zooming, panning, node dragging and resetting the layout.

The coordinated views distinguish two contexts:

- **Temporal context:** defines the period used to construct the network.
- **Relational context:** highlights a team or pair without changing the topology of the network for that period.

The timeline preserves the full temporal domain, while the details panel reports the information relevant to both contexts.

## Dataset

The source is Secret Base's [The History of Charging the Mound](https://www.patreon.com/SecretBase/posts/database-of-weve-142735794), available as a [research spreadsheet](https://docs.google.com/spreadsheets/d/1c1WGP66XSXvFkFaHVJSwdRWsR8n4KGumOuBPTS09BH4/edit?usp=sharing).

The workbook snapshot used by this project contains the following data:

| Metric | Value |
| --- | ---: |
| Historical coverage | 1950–2026 |
| Documented episodes | 267 |
| Inter-team episodes | 265 |
| Other episodes | 2 |
| Teams in the complete network | 31 |
| Distinct team pairs | 141 |

Only the accepted entries in the `Mound-chargings` worksheet are included. The two episodes without two identifiable teams remain in the archive and temporal analysis but do not generate network edges.

The original records include dates, charger and pitcher names, team affiliations, notes, source links and two ordinal scores (0–5): **A**, for charger–pitcher interaction, and **B**, for collective involvement. The scores are preserved separately and are not combined into a severity index.

Preprocessing standardizes dates and missing values, generates identifiers, extracts links and removes duplicate supplementary URLs within each episode. No historical corrections or franchise-name consolidation were performed.

**Data limitations:** the archive contains documented episodes rather than a complete census. Counts reflect the available records, not the actual incidence or probability of confrontations. Coverage and source availability may vary over time, and the original scores reflect the source author's judgments.

## Implementation and design

- **HTML5, CSS3 and JavaScript (ES modules)** for a modular client-side application.
- **D3.js 7.9.0 and SVG** for the network and timeline; HTML and CSS for the details panel.
- **Python and openpyxl** for the Excel-to-JSON preprocessing pipeline.
- **Graph drawing:** an extended force-directed spring embedding, followed by local geometric refinement. Reference node positions are retained when the period changes to support spatial continuity.
- **Visual encoding:** Flannery-scaled node sizes, linearly scaled edge widths and fixed global quantitative scales. The timeline uses stacked bars for contextual counts.
- **Interactive analysis:** annual, team and unordered-pair indexes support retrieval, graph aggregation, rankings, temporal distributions and role counts.

## Repository structure

```text
project/
├── index.html                 # Application entry point
├── data/raw/                  # Original Excel workbook
├── public/data/               # Preprocessed JSON dataset
├── scripts/                   # Python preprocessing
└── src/
    ├── analysis/              # Aggregation and analytical algorithms
    ├── data/                  # Dataset loading and indexes
    ├── layout/                # Network layout refinement
    ├── state/                 # Shared analytical state
    ├── styles/                # Interface styles
    ├── views/                 # Network, timeline and details
    └── main.js                # Application initialization
```

### Regenerate the dataset (optional)

From the `project` directory, install the preprocessing dependency and run:

```bash
python -m pip install openpyxl
python scripts/preprocess_simple.py data/raw/THE_HISTORY_OF_CHARGING_THE_MOUND.xlsx -o public/data/events_1_simple.json
```

The original workbook is not modified. Regeneration is unnecessary for normal use of the application.

## Credits and references

- **Course:** Models and Algorithms for Data Visualization, University of Perugia.
- **Dataset:** Secret Base, *The History of Charging the Mound*.
- **Visualization library:** [D3.js](https://d3js.org/).
- **Design methodology:** course materials and Tamara Munzner, *Visualization Analysis and Design*, CRC Press, 2014.

## License and data attribution

No explicit software license is currently included in this repository. The source dataset and linked historical materials belong to their respective creators; their use and redistribution are subject to applicable permissions and terms. Public availability of the repository does not imply unrestricted reuse of its contents.
