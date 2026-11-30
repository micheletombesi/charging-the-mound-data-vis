# Charging the Mound: Exploring Baseball Confrontations Through Data Visualization

> An interactive, graph-based exploration of historical *charging-the-mound* incidents in baseball.

**Academic project** · Models and Algorithms for Data Visualization · University of Perugia

## Overview

In baseball, *charging the mound* occurs when a batter runs toward the pitcher's mound to confront the pitcher, often following a disputed or provocative pitch. These incidents are memorable moments in the sport's history, but individual episodes are difficult to examine as part of a larger pattern.

**Charging the Mound** is a data visualization project that investigates these confrontations through the relationships between **batters, pitchers, teams, and time**. Instead of presenting incidents exclusively as rows in a table, the project aims to provide an exploratory interface that combines a **node-link network**, a **temporal view**, and **contextual details**.

The central idea is to move between two complementary questions:

- **Who was involved, and how are the participants connected?**
- **When did confrontations occur, and how do the patterns change over time?**

The project is developed as part of the university course **Models and Algorithms for Data Visualization**, following a user- and task-centered design process.

## Project goals

The visualization is designed to support the exploration of historical incidents, particularly to:

- Identify players involved in recorded charging-the-mound incidents and inspect their relationships.
- Explore the distribution of incidents across baseball seasons.
- Examine an individual player or confrontation in greater detail.
- Compare activity in different seasons or time selections.
- Study the aggregate activity across a selected period, while keeping aggregation distinct from comparison.

These are **design goals**, not a claim that every interaction has already been implemented.

## Dataset

The primary data source is the **“The History of Charging the Mound”** database published by **Secret Base**.

- **Original dataset:** [Secret Base — The History of Charging the Mound](https://www.patreon.com/SecretBase/posts/database-of-weve-142735794)
- **Format supplied for this project:** Excel (`.xlsx`)
- **Historical coverage indicated in the workbook:** 1950–2025
- **Primary worksheet:** `Mound-chargings`
- **Additional worksheets:** `Disqualified`, `Pending review`, and `Notes`

### Data fields

The primary worksheet contains the following fields:

| Field | Description |
| --- | --- |
| `URL` | Link to supporting historical material or a source |
| `Date` | Date of the incident |
| `Batter/charger` | Batter or player who charged the mound |
| `Pitcher` | Pitcher involved in the incident |
| `B/C team` | Team of the batter/charger |
| `P team` | Team of the pitcher |
| `Notes` | Additional context and source references, when available |
| `A`, `B` | Source-specific coded fields; their interpretation should not be assumed without documentation |

**Data inclusion policy:** The project's principal analysis is intended to use the accepted incidents in `Mound-chargings`. Records in `Disqualified` and `Pending review` should not be silently merged with confirmed incidents. Their treatment, as well as duplicate handling and any data corrections, must be documented in the preprocessing pipeline.

### Supplementary reference sources

- [Retrosheet](https://www.retrosheet.org/)
- [Baseball-Reference](https://www.baseball-reference.com/)

These resources may support verification or enrichment of baseball-related information; they are **not** presented as confirmed sources of every record in the project.

### Attribution and data limitations

The dataset is credited to its original creators. Its presence in a public GitHub repository, including any redistributed copy or derived data, is subject to the source's applicable terms and permissions.

The incidents represent **documented entries in the source**, not necessarily an exhaustive census of every charging-the-mound confrontation in baseball history. Differences in historical reporting, collection criteria, and source availability may affect comparisons between eras. Counts should therefore be interpreted as counts **within the dataset**.

## Data modeling

The project treats the underlying records as a collection of **events**, with a graph-based representation derived from them.

At the event level, each observation connects a batter/charger to a pitcher and includes a date, team information, and available contextual evidence.

A useful conceptual network model is:

- **Nodes:** baseball players participating in recorded incidents.
- **Links:** confrontations connecting a batter/charger and a pitcher.
- **Link attributes:** incident references, temporal information, and potentially the number of incidents between a pair of players.
- **Node attributes:** player identity and attributes derived from the recorded incidents, such as participation count.

Because a player can be involved in more than one confrontation, the model must preserve the **individual event records** even when multiple events are summarized by a single displayed link. The batter/charger and pitcher roles also remain meaningful and should not be lost during aggregation.

In addition to the network, event dates support a **temporal dataset** that can be aggregated by season or over a selected interval.

## Analytical tasks

The system is intended to support four complementary types of analysis:

| Analytical area | Example user question | Expected analytical outcome |
| --- | --- | --- |
| **Network exploration** | Which players are involved, and whom did they confront? | Locate participants and inspect their incident relationships. |
| **Incident inspection** | What happened in this particular confrontation? | Retrieve the associated date, participants, teams, and available source information. |
| **Temporal comparison** | How do two seasons differ? | Examine their incident patterns as distinct selections. |
| **Temporal aggregation** | What happened across this entire interval? | Combine incident records within the selected period and compute aggregate quantities. |

**Comparison and aggregation are deliberately different operations.** Selecting two seasons for a side-by-side comparison does not imply the same analytical intent as selecting an interval whose incidents should be aggregated. The interface should communicate the current mode explicitly and prevent ambiguous results.

The exact task hierarchy and interaction mappings are part of the ongoing design refinement.

## Visualization design

The proposed dashboard follows a **coordinated multiple-view** approach:

```text
┌──────────────────────────────────────────────────────────┐
│                    Network visualization                 │
│                                                          │
│           Interactive player–incident graph              │
│                                                          │
├───────────────────────────┬──────────────────────────────┤
│                           │                              │
│      Temporal view        │        Details panel         │
│                           │                              │
│   Seasons and selections  │  Selected player / incident  │
│                           │                              │
└───────────────────────────┴──────────────────────────────┘
```

### Network visualization

The **main, upper view** is a node-link graph intended to communicate the structure of the player relationships. The design investigates a **force-directed layout**, with visually distinguishable nodes and connections and contextual emphasis when the user makes a selection.

The network is not intended to encode time through node position: time is handled explicitly by the temporal view.

### Temporal view

A **lower-left timeline** provides an overview of incidents across seasons and a way to define the temporal context of an analysis. It is intended to support both individual-season inspection and more advanced temporal selections, with an explicit distinction between **comparison** and **interval aggregation**.

### Details panel

A **lower-right details panel** provides information on the selected entity or incident. Depending on the selection, this can include names, teams, dates, source links, explanatory notes, and relevant counts.

### Coordinated views

The views are designed to work together: changing the temporal context affects the network under examination, while selecting an element in the network reveals relevant information in the details panel. Interaction behavior and visual encodings will be finalized as part of the design process.

## Interaction design

The design considers the following interaction operations:

- **Selection:** focus on a player, relationship, incident, or temporal context.
- **Exploration:** navigate the node-link visualization.
- **Zooming and panning:** inspect different areas of the network.
- **Filtering:** restrict the displayed data to a season or selected period.
- **Details on demand:** inspect the evidence and attributes behind a visual element.
- **Reconfiguration / coordinated updates:** adapt the displayed views to the selected analytical mode.

These operations are **proposed behavior** until validated and implemented. An important design requirement is that visually similar selections should not trigger conceptually different analyses without clear feedback to the user.

## Design methodology

The project follows the visualization design methodology introduced in the course, drawing on the **nested model** of visualization design and the distinction between *what* is represented, *why* users need it, and *how* to represent it.

The main phases are:

1. **Domain analysis:** understand the baseball context, prospective users, and analytical questions.
2. **Data modeling:** inspect, clean, transform, and characterize the original event records.
3. **Task modeling:** translate domain questions into explicit, feasible analytical tasks.
4. **Visualization design:** choose suitable visual idioms, marks, channels, and coordinated views.
5. **Interaction design:** define interaction operations and intuitive ways to perform them.
6. **Algorithm engineering:** consider graph layout, filtering, aggregation, and performance.
7. **Implementation and evaluation:** build the visualization and assess whether it supports the intended tasks.

The design is **iterative**: task feasibility and implementation constraints can motivate revisions to earlier decisions.

## Technologies and implementation direction

The intended implementation is a **web-based interactive visualization** centered on:

- **JavaScript** for data handling and interaction logic.
- **D3.js** for data-driven visual elements and interactive network layouts.
- **HTML / CSS / SVG** for the interface and graphical representation.
- **Preprocessed structured data** (for example JSON) to connect the source event records to the interactive views.

The exact build tools, dependencies, data-processing scripts, and application architecture will be documented after they are finalized. No unverified installation or launch commands are provided here.

## Project status

**Current stage: design and task-model refinement.**

The broad visualization concept and proposed dashboard structure have been established. The task model is being consolidated, followed by corresponding refinements to the interaction and visualization designs.

### Planned milestones

- [x] Select and inspect the initial historical dataset.
- [x] Establish a graph-and-timeline visualization concept.
- [x] Sketch the coordinated dashboard layout.
- [ ] Finalize the analytical task definitions and boundaries.
- [ ] Consolidate the interaction design and interface states.
- [ ] Refine marks, channels, visual idioms, and legends.
- [ ] Implement and validate the preprocessing pipeline.
- [ ] Implement the interactive views and their coordination.
- [ ] Test task completion, readability, and performance.
- [ ] Document setup instructions and deployment.

This checklist records the design stage described here; implementation progress should be updated alongside repository changes.

## Repository organization

The repository is intended to contain the application source, data-processing assets, and project documentation. Once the actual directory structure is established, this section should be updated to list the real paths rather than a speculative file tree.

## Credits and references

**Course:** Models and Algorithms for Data Visualization — University of Perugia.

**Dataset:** Secret Base, *The History of Charging the Mound* ([source](https://www.patreon.com/SecretBase/posts/database-of-weve-142735794)).

**Background and verification resources:** [Retrosheet](https://www.retrosheet.org/) and [Baseball-Reference](https://www.baseball-reference.com/).

**Visualization framework:** [D3.js](https://d3js.org/).

**Design reference:** Tamara Munzner, *Visualization Analysis and Design*, CRC Press, 2014, and course materials covering design models, data modeling, visual encoding, interaction design, and graph drawing.

## License

**Not specified yet.** The source code license and the permitted use or redistribution of third-party dataset content must be evaluated separately. Until a license is added, do not assume that the repository contents are available for unrestricted reuse.

