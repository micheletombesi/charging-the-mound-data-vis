# AGENTS.md — Charging the Mound

## 1. Project Context

Il progetto è sviluppato da due studenti per l'esame universitario di Models and Algorithms for Data Visualization. L'obiettivo è realizzare una web application interattiva denominata **Charging the Mound: Exploring Baseball Confrontations Through Time and Networks**, dedicata all'esplorazione temporale e relazionale degli episodi documentati di charging the mound nel baseball.

L'applicazione deve permettere di analizzare la distribuzione temporale degli episodi, individuare le squadre maggiormente coinvolte, esplorare le relazioni tra squadre e ricostruire gli episodi documentati attraverso informazioni dettagliate e fonti originali.

Il progetto non deve essere trattato come una semplice dashboard statistica: rappresenta l'implementazione di un processo strutturato di progettazione InfoVis, basato sui modelli, sugli algoritmi e sulle metodologie presentate durante il corso universitario.

Le fasi di progettazione sono già state completate e consolidate:

- Domain Analysis.
- Data Modelling.
- Task Modelling.
- Interaction Design.
- Visualization Design.
- Algorithm Design & Engineering.
- Architectural & Technological Choices.

Non modificare arbitrariamente le decisioni consolidate durante queste fasi. Eventuali modifiche sostanziali devono essere motivate, discusse e approvate dagli sviluppatori.

## 2. General Working Rules

Agire come collaboratore tecnico e guida nello sviluppo del progetto, mantenendo un approccio incrementale, didattico e metodologicamente rigoroso.

Rispettare le seguenti regole:

- Analizzare i file effettivamente presenti nel repository prima di proporre modifiche.
- Non presumere che il codice esistente corrisponda esattamente agli esempi riportati nella documentazione.
- Preservare il lavoro già svolto e funzionante.
- Non riscrivere moduli esistenti senza una necessità concreta.
- Mantenere la corrispondenza tra decisioni progettuali, algoritmi teorici e implementazione.
- Spiegare le modifiche significative e motivare le scelte implementative.
- Privilegiare soluzioni semplici, modulari, leggibili e proporzionate alle dimensioni del dataset.
- Evitare framework, dipendenze, strutture dati e ottimizzazioni non necessari.
- Non introdurre funzionalità estranee ai task approvati senza discuterne prima l'utilità.
- Non utilizzare valori quantitativi inventati nelle visualizzazioni reali.
- Non presentare mockup, simulazioni illustrative o risultati attesi come output effettivamente verificati.
- Calcolare dinamicamente aggregazioni, cardinalità e domini quantitativi a partire dal dataset.
- Verificare la correttezza degli algoritmi prima di sviluppare le rappresentazioni che dipendono da essi.
- Distinguere chiaramente test eseguiti, risultati attesi e verifiche ancora da effettuare.
- Segnalare problemi, limitazioni, assunzioni e decisioni non ancora approvate.
- Non alterare silenziosamente i dati originali.
- Mantenere l'interfaccia utente in inglese.
- Utilizzare nomi di variabili, funzioni, moduli e commenti del codice prevalentemente in inglese.
- Utilizzare l'italiano per le spiegazioni rivolte agli sviluppatori, salvo richiesta differente.
- Procedere una fase di sviluppo alla volta, verificandone il funzionamento prima di passare alla successiva.
- Aggiornare la documentazione quando una decisione progettuale viene effettivamente modificata.

Gli sviluppatori devono comprendere il codice e gli algoritmi utilizzati, anche in vista della discussione universitaria. Non limitarsi a generare codice funzionante senza spiegare le scelte rilevanti.

## 3. Course Material and Design Documentation

Le decisioni progettuali derivano dalle lezioni universitarie e dal progetto di esempio presentato durante il corso.

Materiale didattico di riferimento:

- `02.1-DesignModels.pdf`
- `03.1-DataModeling.v1.pdf`
- `05.1-Perception.pdf`
- `05.2-VisualizationDesign-v3.pdf`
- `05.3-VisualIdioms.pdf`
- `06.1-InteractionDesign.pdf`
- `07.1-TechnologicaChoices.pdf`
- `08.1-2DRangeSearch.new.pdf`
- `08.1-AlgEng-Analysis.pdf`
- `08.2-GD-Treemaps.pdf`
- `08.3-GD-NodeLinkVisualization_of_Trees.pdf`
- `08.4-GD-Force-directed.pdf`
- `L1-d3_intro.pdf`
- `L2-working-with-data.pdf`
- `L3-force_directed.pdf`
- `Project-example-D3.pdf`

Documentazione progettuale prodotta durante le conversazioni:

- Interaction Design.
- Visualization Design.
- Algorithm Design & Engineering.
- 01 — Data Structures.
- 02 — Algorithms for Interactive Analysis.
- 03 — Graph Drawing Algorithms.
- Architectural & Technological Choices.

Consultare tali documenti, se disponibili nel repository, quando è necessario chiarire una scelta progettuale. Non attribuire al materiale didattico informazioni non effettivamente verificate.

Riferimenti metodologici principali: Nested Model for Visualization Design, Action–Target Task Abstraction, Expressivity–Effort Plane, visual marks and channels, perceptual effectiveness, coordinated multiple views, interaction taxonomy, algorithm engineering e force-directed graph drawing.

Il professore ha chiarito che gli algoritmi devono essere introdotti in funzione delle effettive esigenze del progetto, non per raggiungere un numero prestabilito di algoritmi.

## 4. Domain and Dataset

Il dataset originale è:

`THE_HISTORY_OF_CHARGING_THE_MOUND.xlsx`

Worksheet utilizzato:

`Mound-chargings`

Colonne originali:

- URL.
- Date.
- Batter/charger.
- Pitcher.
- B/C team.
- P team.
- Notes.
- A.
- B.

L'unità fondamentale di analisi è il singolo episodio documentato.

I punteggi A e B sono attributi ordinali distinti, compresi tra 0 e 5:

- A: interazione tra charger e pitcher.
- B: coinvolgimento collettivo.

Il criterio di inclusione degli episodi nel dataset è A ≥ 2 oppure B ≥ 2.

Non sommare A e B per costruire un punteggio complessivo di aggressività o gravità. Non trattare automaticamente questi attributi ordinali come misure quantitative continue.

L'applicazione analizza esclusivamente gli episodi documentati nell'archivio. I conteggi non rappresentano necessariamente tutti gli episodi realmente avvenuti, né tassi di aggressività, probabilità di confronto o misure oggettive della rivalità tra squadre.

Le etichette delle squadre devono mantenere le attribuzioni originali del dataset. Non effettuare franchise normalization, aggregazioni tra denominazioni storiche, rinominazioni o correzioni storiche automatiche.

## 5. Definitive Dataset Version

Il dataset definitivo dell'applicazione è:

`public/data/events_1.json`

Non utilizzare il precedente `events.json`, che rappresentava una versione differente contenente due correzioni storiche non compatibili con le decisioni definitive del Data Modelling.

La versione `events_1.json` contiene:

| Proprietà                         | Valore verificato |
| --------------------------------- | ----------------- |
| Episodi complessivi               | 267               |
| Episodi inter-team                | 265               |
| Episodi particolari               | 2                 |
| Squadre                           | 31                |
| Coppie distinte                   | 141               |
| Primo anno                        | 1950              |
| Ultimo anno                       | 2026              |
| Gruppi annuali                    | 77                |
| Anni senza episodi                | 10                |
| Correzioni storiche               | 0                 |
| Massimo grado pesato              | 29                |
| Massimo peso di un arco           | 6                 |
| Massimo numero annuale di episodi | 13                |

Ulteriori risultati verificati:

- Tigers possiede il massimo grado pesato globale, pari a 29.
- Indians–Tigers è la coppia con peso massimo, pari a 6.
- Nei sei episodi Indians–Tigers, Indians compare cinque volte come charger team e Tigers una volta.
- Gli anni 1980 e 1987 presentano entrambi 13 episodi documentati.
- Sono presenti 10 anni senza episodi.

I due episodi particolari sono:

- `mound-0026`, 1966-08-30, Tom Gorman, umpire, pitcher team Mets.
- Episodio del 1995-09-28, John Murray, spectator, pitcher team Cubs.

Entrambi hanno `chargerTeamId: null`.

Devono essere inclusi nella Timeline, negli episodi contestuali e nei conteggi complessivi delle squadre conosciute, ma non devono generare archi del grafo.

Non creare nodi fittizi denominati Unknown, Umpire, Spectator o N/A.

Per l'episodio `mound-0013`, conservare la data 1959-05-04 e il pitcher team Twins, come nel dataset originale, senza introdurre la correzione Washington Senators.

La versione precedente con correzioni aveva 32 squadre e 142 archi. Questi valori sono obsoleti e non devono essere utilizzati per il dataset definitivo.

Tutti i valori numerici sopra riportati costituiscono riferimenti per la verifica, non costanti da inserire negli algoritmi di produzione.

## 6. Offline Preprocessing

Lo script esistente è:

`scripts/preprocess.py`

Utilizza Python e openpyxl.

Responsabilità:

- Lettura del worksheet Excel.
- Normalizzazione dei valori testuali.
- Conversione delle date in formato ISO YYYY-MM-DD.
- Normalizzazione dei valori mancanti.
- Generazione di identificatori stabili per eventi e squadre.
- Estrazione degli URL e degli hyperlink presenti nelle celle.
- Conservazione della provenienza delle fonti.
- Riconoscimento degli episodi particolari.
- Validazione dei riferimenti.
- Ordinamento cronologico.
- Generazione del JSON.

Lo script genera per impostazione predefinita:

`public/data/events_1.json`

Esempio di esecuzione dalla root del progetto:

```
python scripts/preprocess.py "data/raw/THE_HISTORY_OF_CHARGING_THE_MOUND.xlsx" --output public/data/events_1.json
```

Lo script non applica correzioni storiche.

È già stata verificata la riproducibilità del preprocessing eseguendo lo script sul workbook originale e confrontando il JSON rigenerato con `events_1.json`: i contenuti risultano equivalenti.

Non riscrivere il preprocessing se non necessario.

Nota tecnica: l'esempio di utilizzo nella docstring dello script menziona ancora `events.json`, mentre il percorso di output effettivo è `events_1.json`. Questa incongruenza documentale può essere corretta senza modificare la logica.

## 7. JSON Data Contract

La struttura principale del JSON è:

```
{
    source: {
        workbook: string,
        sheet: string,
        snapshotId: string
    },

    teams: [
        {
            teamId: string,
            label: string
        }
    ],

    events: [
        {
            eventId: string,
            sourceRow: number,
            date: string,

            chargerName: string,
            chargerRole: string | null,
            chargerTeamId: string | null,

            pitcherName: string,
            pitcherTeamId: string | null,

            notes: string | null,
            primaryUrl: string | null,

            additionalSources: [
                {
                    url: string,
                    origins: string[]
                }
            ],

            sourceValues: {
                A: number | null,
                B: number | null
            }
        }
    ],

    corrections: []
}
```

Lo schema precedente è una descrizione JavaScript del contratto dati, non un file JSON valido da utilizzare direttamente.

Gli identificatori delle squadre sono stringhe normalizzate, ad esempio:

- `tigers`
- `indians`
- `white-sox`
- `red-sox`

Gli identificatori degli eventi derivano dalla riga del workbook, ad esempio `mound-0002`.

Preservare tutti gli attributi originali durante l'elaborazione runtime.

Gli attributi computazionali aggiunti nel Data Layer sono:

- `year`
- `isInterTeam`
- `pairKey`

Non modificare direttamente gli eventi originali caricati dal JSON.

## 8. Task Modelling

Sono stati consolidati quattro macrotask principali.

### M1 — Identify Peak Seasons and Most Involved Teams

Identificare le stagioni con il maggior numero di episodi documentati e le squadre maggiormente coinvolte negli episodi inter-team durante un periodo selezionato.

Operazioni supportate:

- Esplorazione della distribuzione temporale globale.
- Confronto delle frequenze annuali.
- Identificazione delle stagioni di massimo.
- Selezione di un periodo.
- Confronto dei gradi pesati.
- Identificazione delle squadre con coinvolgimento inter-team massimo.
- Recupero dei valori quantitativi esatti.

### M2 — Explore a Team and Its Opponents

Esplorare gli avversari di una squadra conosciuta e la distribuzione temporale dei relativi episodi.

Operazioni supportate:

- Individuazione della squadra.
- Esplorazione del suo vicinato diretto.
- Confronto dei pesi degli archi incidenti.
- Identificazione degli avversari maggiormente coinvolti.
- Esplorazione delle stagioni interessate.
- Recupero degli episodi documentati.
- Distinzione tra coinvolgimento totale e coinvolgimento inter-team.

### M3 — Identify the Most Frequent Pairs

Identificare le coppie di squadre con il maggior numero di episodi documentati in un periodo.

Operazioni supportate:

- Confronto dei pesi degli archi.
- Identificazione delle coppie con peso massimo.
- Gestione degli ex aequo.
- Recupero dei conteggi esatti.
- Esplorazione degli episodi sottostanti.

Non confondere il task M3 con l'analisi di due squadre già conosciute, che appartiene a M4.

Non interpretare automaticamente una coppia come una rivalità. Se tutti gli archi hanno peso 1, non parlare di ricorrenza degli episodi.

### M4 — Verify and Reconstruct Events Between Two Known Teams

Verificare l'esistenza di episodi documentati tra due squadre conosciute e ricostruirne la cronologia e l'assegnazione dei ruoli.

Operazioni supportate:

- Individuazione delle due squadre.
- Verifica dell'esistenza o assenza della relazione.
- Distinzione tra assenza nel periodo e assenza nell'intero archivio.
- Recupero degli episodi in ordine cronologico.
- Confronto dei ruoli charger/pitcher.
- Consultazione delle note, dei punteggi originali e delle fonti.

### Additional Requirements

- R1: selezione e aggregazione di intervalli temporali contigui.
- R2: distribuzione temporale contestuale di una squadra o coppia.
- R3: possibilità di interrogare una coppia arbitraria anche se non esiste un arco.
- R4: tracciabilità degli episodi attraverso dati e fonti originali.

La selezione di un intervallo temporale rappresenta un'aggregazione del periodo, non un confronto simultaneo tra due intervalli indipendenti.

Il confronto simultaneo tra intervalli non fa parte delle funzionalità attualmente approvate.

## 9. Interaction Design

La dashboard utilizza tre coordinated multiple views:

- Su desktop, Network View e Timeline View condividono la colonna sinistra con la rete sopra.
- Il Details Panel occupa la colonna destra a tutta altezza, con scorrimento interno.
- Su desktop, il divisore tra Network e Timeline permette di scambiare spazio verticale trascinandolo o usando le frecce su e giù.
- Sugli schermi stretti, le tre viste si impilano nell'ordine Network, Timeline e Details.

L'header contiene il titolo, il contesto corrente e i controlli principali.

Le viste condividono uno stato analitico centrale.

Lo stato è formalmente rappresentato come:

S = (T, R)

dove T è il contesto temporale e R è il contesto relazionale.

T può rappresentare:

- Intero archivio.
- Singolo anno.
- Intervallo inclusivo di anni consecutivi.

R può rappresentare:

- Nessun focus relazionale.
- Una singola squadra.
- Una coppia di squadre distinte.

Rappresentazione JavaScript:

```
{
    temporal: {
        startYear: 1950,
        endYear: 2026
    },
    relational: {
        type: "all"
    }
}
```

Team focus:

```
{
    type: "team",
    teamId: "tigers"
}
```

Pair focus:

```
{
    type: "pair",
    teamA: "indians",
    teamB: "tigers"
}
```

Il singolo anno è rappresentato mediante un intervallo con estremi coincidenti.

Non mantenere una variabile ridondante per lo stato visivo S0–S3: derivarlo dal contesto analitico.

Stati visivi approvati:

- S0 — Overview: intero archivio, nessun focus.
- S1 — Period focus: intervallo ristretto, nessun focus.
- S2 — Team focus: squadra selezionata, qualsiasi periodo.
- S3 — Pair focus: coppia selezionata, qualsiasi periodo.
- S4 — Find relation: modalità temporanea di selezione di una coppia.

S4 è una modalità interattiva, non un nuovo contesto analitico definitivo. Deve preservare il contesto precedente fino alla conferma.

### Interaction Rules

Il filtro temporale modifica gli eventi utilizzati per costruire il grafo.

Il focus relazionale non filtra ulteriormente la topologia del grafo: modifica l'enfasi visiva e i risultati contestuali.

In S2 evidenziare:

- Nodo selezionato.
- Vicini diretti.
- Soltanto gli archi incidenti al nodo selezionato.

Non evidenziare gli archi tra due vicini se non sono incidenti alla squadra selezionata.

In S3 evidenziare:

- I due nodi della coppia.
- Il relativo arco, se presente nel periodo.

Non generare archi fittizi per rappresentare coppie senza episodi.

Se una squadra selezionata non è attiva nel periodo, mostrarla come ghost node utilizzando le coordinate persistenti del layout globale.

Distinguere chiaramente ghost nodes da nodi con grado pesato positivo.

### Find Relation

La selezione diretta di un arco è il metodo principale per selezionare una coppia.

Find relation costituisce un meccanismo alternativo per:

- Archi difficili da selezionare.
- Coppie senza arco nel periodo.
- Coppie mai documentate nell'archivio.

Deve permettere di selezionare due squadre distinte dal Team Registry completo, anche se inattive nel periodo.

La modalità deve essere non modale, con conferma e annullamento.

La conferma produce S3.

L'annullamento preserva il contesto precedente.

### Temporal Interaction

La Timeline mantiene sempre l'intero dominio temporale 1950–2026.

Il brushing deve selezionare intervalli inclusivi di anni consecutivi.

Gli anni senza episodi devono essere selezionabili.

Il brushing non deve ridimensionare automaticamente l'asse temporale.

Il focus relazionale deve mostrare la propria distribuzione sull'intero archivio, anche al di fuori dell'intervallo selezionato.

Gli aggiornamenti durante il brushing possono essere continui, ma devono evitare ricalcoli se l'intervallo discreto degli anni non cambia.

Valutare `requestAnimationFrame` solo se necessario.

### Selection and Reset Rules

- Hover: interazione transitoria.
- Click: selezione persistente.
- Find team: seleziona una squadra dal registro completo e preserva il filtro temporale. Se la squadra è inattiva nel periodo, la ricerca segnala l'assenza e la conferma la mostra come ghost node.
- Con una squadra già selezionata, Shift+click su un altro nodo seleziona la coppia come Find relation, anche se l'arco è assente nel periodo.
- Clear period: ripristina l'intero archivio preservando il focus relazionale.
- Clear relation/focus: rimuove il focus preservando il periodo.
- Reset all: ripristina il contesto analitico iniziale.
- Reset layout: ripristina le coordinate originali, indipendentemente dal contesto analitico.
- Fit view: adatta geometricamente il grafo alla viewport senza modificare gli aggregati.
- Il click sullo sfondo della Network View equivale a Clear focus e preserva il periodo. Pan e drag non cancellano il focus.
- Zoom, pan e drag non devono modificare il contesto analitico.

## 10. Visualization Design

### Network View

Visual idiom: weighted undirected node-link diagram.

I nodi rappresentano le squadre.

Gli archi rappresentano coppie non ordinate di squadre distinte che possiedono almeno un episodio inter-team nel periodo selezionato.

Il peso dell'arco è il numero di episodi inter-team della coppia nel periodo.

Il grado pesato del nodo è la somma dei pesi degli archi incidenti.

Non utilizzare la direzione degli archi per codificare charger e pitcher. L'assegnazione dei ruoli viene mostrata nel Details Panel.

La dimensione del nodo codifica il grado pesato con la compensazione percettiva di Flannery, approvata in sostituzione della proporzionalità diretta dell'area. Il raggio massimo resta fisso e l'area cresce con il grado pesato elevato alla potenza 1.1432.

Formula:

r(v) = rMax × (weightedDegree(v) / maxDegree)^0.5716

Lo spessore dell'arco deve essere direttamente proporzionale al peso.

Formula:

width(e) = maxWidth × weight(e) / maxEdgeWeight

I domini quantitativi devono essere globali e costanti durante le interazioni.

Non utilizzare il minimo e massimo del periodo corrente per riscalare nodi e archi.

Il grado pesato zero non deve essere rappresentato attraverso un normale nodo quantitativo con dimensione minima artificiale.

Per migliorare la selezionabilità utilizzare hit areas trasparenti separate dai marks visibili.

Palette iniziale approvata:

- Neutral: `#829caf`
- Selected: `#2563a6`
- Neighbor: `#7ca8d0`
- Temporal accent: `#b48743`

Non utilizzare 31 colori categoriali differenti per le squadre.

Utilizzare enfasi, opacità e contorno per distinguere selezioni persistenti.

Il colore non deve essere l'unico indicatore dello stato di selezione.

La posizione dei nodi deriva dalla topologia e dall'algoritmo di layout, non rappresenta direttamente un attributo quantitativo.

### Timeline View

Visual idiom: annual contextual stacked bar chart.

- Un gruppo annuale per ciascun anno del dominio.
- Baseline a zero.
- Dominio verticale globale e costante.
- Distribuzione globale degli episodi sempre disponibile.
- Distribuzione contestuale della squadra o coppia nella parte inferiore della barra.
- Distribuzione complementare nella parte superiore.
- Altezza complessiva della barra uguale al conteggio globale annuale.
- Brushing evidenziato mediante regione traslucida, bordo e handles.
- Tooltip per i valori quantitativi esatti.
- Tick temporali leggibili, indicativamente ogni 5–10 anni.
- Hit areas anche per gli anni con conteggio zero.

La distribuzione complementare deve essere calcolata come:

otherDistribution[y] = globalDistribution[y] - relationalDistribution[y]

Nello stato senza focus relazionale, rappresentare la distribuzione globale senza evidenziazione contestuale artificiale.

### Details Panel

Il pannello deve contenere:

- Indicazione esplicita del contesto corrente.
- Riepilogo quantitativo.
- Classifiche pertinenti.
- Elenco cronologico degli episodi contestuali.
- Informazioni espandibili degli episodi.
- Fonti originali consultabili.

Utilizzare principalmente HTML e CSS.

Per le classifiche utilizzare barre orizzontali con scale globali e conteggi numerici espliciti.

Mostrare inizialmente i primi cinque elementi, includendo tutti gli elementi con punteggio uguale al quinto.

Consentire l'espansione della classifica completa.

Ordinare per valore decrescente, etichetta alfabetica e identificatore come ulteriore criterio deterministico.

Utilizzare competition ranking, ad esempio 1, 1, 3, 4.

Nel riepilogo generale, le sezioni delle squadre e delle coppie mostrano etichette, barre e conteggi. Il sottotitolo indica il criterio di ordinamento decrescente. La classifica degli avversari mostra anche il rank.

Le classifiche delle squadre nel contesto M1 utilizzano il grado pesato, non il coinvolgimento complessivo.

La classifica degli avversari utilizza il peso degli archi incidenti.

La classifica delle coppie utilizza il peso degli archi.

Nel team focus distinguere:

- Total involvement.
- Inter-team involvement / weighted degree.
- Other episodes.
- Distinct opponents.

Nel pair focus mostrare due barre orizzontali separate per la distribuzione charger/pitcher, con etichette e conteggi assoluti.

Non mostrare una distribuzione dei ruoli come se fosse significativa in assenza di episodi della coppia nel periodo. Indicare il caso non applicabile.

Nell'elenco degli episodi preservare:

- Data.
- Charger e pitcher.
- Squadre e ruoli.
- Note originali.
- Punteggi A e B separati.
- Fonte principale.
- Fonti aggiuntive.

Le note devono essere presentate come informazioni della fonte originale, non come affermazioni indipendentemente verificate dagli sviluppatori.

### Visual Consistency Requirements

- VC1: nodi con lo stesso grado pesato devono avere la stessa area.
- VC2: grado pesato maggiore implica area maggiore.
- VC3: archi con lo stesso peso devono avere lo stesso spessore.
- VC4: classifiche e grafo devono derivare dagli stessi aggregati.
- VC5: evidenziare soltanto gli archi pertinenti al focus.
- VC6: il cambio del focus relazionale non deve modificare le dimensioni quantitative o le coordinate dei nodi.
- VC7: la somma della distribuzione contestuale negli anni selezionati deve corrispondere al numero di episodi mostrati nel Details Panel.

## 11. Data Structures

Il progetto adotta strutture dati semplici ed efficienti, adeguate alle dimensioni dell'archivio.

Strutture progettate:

- DS1 — Event Dataset.
- DS2 — Team Registry.
- DS3 — Year Index.
- DS4 — Team Index.
- DS5 — Pair Index.
- DS6 — Global Distribution.
- DS7 — Temporal Events.
- DS8 — Weighted Graph Model.
- DS9 — Adjacency Index.
- DS10 — Relational Distribution.
- DS11 — Contextual Events.
- DS12 — Rankings and Summaries.
- DS13 — Persistent Node Positions.
- DS14 — Application State.

Utilizzare Array, Map e Set di JavaScript.

Non introdurre range trees, quadtrees analitici, adjacency matrices, heap o prefix sums senza una necessità dimostrata.

La simulazione D3 può utilizzare internamente strutture più avanzate, ad esempio quadtree e Barnes–Hut.

Gli indici devono contenere riferimenti agli stessi oggetti evento normalizzati, evitando copie complete degli eventi per ciascun indice.

Il Year Index è un array di gruppi annuali, inclusi quelli vuoti.

L'indice di un anno è:

index = year - minYear

Il Team Index associa ciascun teamId agli eventi che coinvolgono la squadra.

Un episodio deve essere inserito una sola volta nella lista della medesima squadra.

Il Pair Index associa la chiave canonica di una coppia agli episodi inter-team della coppia.

La canonical pair key è ottenuta mediante ordinamento degli identificatori e serializzazione JSON:

```
JSON.stringify(a < b ? [a, b] : [b, a])
```

Non utilizzare coppie direzionali come chiavi del grafo.

Non utilizzare il Pair Index per episodi con una sola squadra conosciuta o con due identificatori coincidenti.

## 12. Algorithms for Interactive Analysis

### A0 — Index Construction

Implementato in D1.

- Validazione del dataset.
- Costruzione del Team Registry.
- Aggiunta degli attributi computazionali runtime.
- Ordinamento cronologico.
- Costruzione di Year Index, Team Index e Pair Index.
- Calcolo della distribuzione globale.

Complessità temporale complessiva:

O(n log n + V + Y)

Costruzione degli indici dopo l'ordinamento:

O(n + V + Y), attesa.

Complessità spaziale:

O(n + V + L + Y)

### A1 — Temporal Range Reporting

Recupera gli eventi nell'intervallo inclusivo selezionato visitando soltanto i gruppi annuali pertinenti.

Non scansionare sistematicamente l'intero dataset.

Per l'intero archivio, riutilizzare direttamente `data.events`.

Complessità: O(t + kT).

### A2 — Weighted Graph Aggregation

Scansiona gli eventi temporali e aggrega gli archi tramite EdgeMap.

Ignora gli episodi non inter-team.

Per ciascuna coppia canonica incrementa il peso di un'unità.

### A3 — Weighted Degree and Adjacency Construction

Dopo l'aggregazione degli archi, costruisce NodeMap e Adjacency Index.

Il grado pesato viene calcolato a partire dai pesi degli archi già aggregati.

Non calcolare separatamente i gradi mediante aggregazioni potenzialmente incoerenti.

A2 e A3 hanno complessità temporale attesa O(1 + kT) e spazio O(VT + LT).

### A4 — Neighborhood Retrieval

Recupera gli archi incidenti tramite Adjacency Index e identifica i vicini diretti.

Non utilizzare BFS o DFS, poiché non sono richieste interrogazioni sui cammini.

Complessità attesa O(1 + degT(v)).

### A5 — Relational Lookup and Pair Verification

Recupera gli eventi relazionali tramite Team Index o Pair Index.

Distingue:

- `periodCount`: episodi della coppia nel periodo.
- `archiveCount`: episodi della coppia nell'intero archivio.

Il recupero dei riferimenti ha complessità attesa O(1).

L'enumerazione degli episodi ha costo O(kR).

### A6 — Relational Distribution

Calcola la distribuzione annuale degli eventi relativi al focus sull'intero archivio.

Non limitare questo calcolo agli eventi del periodo corrente.

Complessità temporale O(Y + kR).

Spazio O(Y).

### A7 — Ranking with Ties

Crea una copia degli elementi, calcola il punteggio, ordina completamente la classifica, assegna competition ranks e produce Top 5 con ex aequo.

Non modificare gli array originali del grafo.

Non utilizzare heap o algoritmi Top-k più complessi.

Complessità temporale O(1 + m log(m + 1)).

Spazio O(m).

### A8 — Role Aggregation

Conta le due assegnazioni dei ruoli per la coppia selezionata.

- teamA charger, teamB pitcher.
- teamB charger, teamA pitcher.

Restituisce anche l'indicatore `applicable`.

Complessità O(1 + kTR).

Spazio O(1).

### A9 — Adaptive Contextual Filtering

Calcola l'intersezione:

E(T,R) = ET ∩ ER

Strategia:

- Se il focus è all, restituisce direttamente gli eventi temporali.
- Se il periodo è l'intero archivio, restituisce direttamente gli eventi relazionali.
- Negli altri casi, confronta le cardinalità di ET ed ER.
- Scansiona il sottoinsieme più piccolo.
- Verifica il predicato temporale o relazionale rimanente.

Complessità temporale:

O(1 + min(kT, kR))

Spazio aggiuntivo O(kTR), nei casi in cui viene costruito un nuovo array.

Preservare l'ordine cronologico senza effettuare ordinamenti aggiuntivi.

## 13. Analysis Layer — Actual Code Contract

D2 è già stato implementato, testato e verificato dagli sviluppatori tramite Go Live.

Prima di modificare o utilizzare le API, verificare le firme effettive nei file del repository.

### `src/data/loader.js`

Esporta `loadDataset()`.

Utilizza:

```
new URL(
    "../../public/data/events_1.json",
    import.meta.url
)
```

Carica il dataset mediante `globalThis.d3.json()`.

### `src/data/validation.js`

Esporta `validateDataset(dataset)`.

Verifica schema, identificatori, date, riferimenti, punteggi, URL e correzioni.

Distingue errori bloccanti e warning.

Non elimina o modifica silenziosamente i record.

### `src/data/indexes.js`

Esporta:

- `canonicalPair(a, b)`
- `buildIndexes(dataset)`

Modello statico principale:

```
{
    events,
    teamRegistry,
    minYear,
    maxYear,
    Y,
    yearIndex,
    teamIndex,
    pairIndex,
    globalDistribution
}
```

Eventuali proprietà aggiuntive devono essere verificate nel sorgente effettivo.

### `src/analysis/temporal.js`

Funzioni principali:

- `getTemporalEvents(data, temporal)`
- `computeRelationalDistribution(events, minYear, Y)`

### `src/analysis/graph.js`

Funzioni principali:

- `buildWeightedGraph(events, teamRegistry)`
- `getNeighborhood(teamId, adjacencyIndex)`

Il Graph Model ha la seguente struttura:

```
{
    nodes,
    edges,
    nodeMap,
    edgeMap,
    adjacencyIndex
}
```

Struttura dei nodi:

```
{
    teamId,
    label,
    weightedDegree
}
```

Struttura degli archi:

```
{
    pairKey,
    source,
    target,
    weight,
    label
}
```

`source` e `target` devono rimanere identificatori stringa nel modello analitico.

`adjacencyIndex` associa teamId agli archi incidenti.

### `src/analysis/relational.js`

Funzioni principali:

- `getRelationalEvents(data, relation)`
- `verifyPair(data, graph, a, b)`
- `getContextualEvents(temporalEvents, relationalEvents, temporal, relation, data)`
- `computeRoleDistribution(events, teamA, teamB)`

### `src/analysis/rankings.js`

Funzione principale:

```
buildRanking(items, score, limit = 5)
```

Restituisce:

```
{
    ranked,
    compact
}
```

### `src/analysis/summaries.js`

Funzioni principali:

- `computePeriodSummary(events, graph)`
- `computeTeamSummary(teamId, events, graph)`

Period summary:

```
{
    total,
    interTeam,
    otherEpisodes,
    teamCount,
    pairCount
}
```

Team summary:

```
{
    teamId,
    total,
    interTeam,
    otherEpisodes,
    opponentCount
}
```

Il coinvolgimento complessivo della squadra è distinto dal grado pesato.

### `src/analysis/analysisModel.js`

Funzioni principali:

- `initialState(data)`
- `updateAnalysis(data, state, previous = null)`
- `createAnalysis(data)`

Il modello analitico comprende:

```
{
    state,
    temporalEvents,
    graph,
    teamRanking,
    relationRanking,
    periodSummary,
    relationalEvents,
    relationalDistribution,
    otherDistribution,
    contextualEvents,
    neighborhood,
    opponentRanking,
    pairStatus,
    roleDistribution,
    summary
}
```

Le proprietà non pertinenti al focus devono essere impostate a null, evitando risultati residui appartenenti al contesto precedente.

`createAnalysis(data)` restituisce:

```
{
    overview,
    domains: {
        maxDegree,
        maxEdgeWeight,
        maxAnnualCount
    }
}
```

I domini vengono ricavati dal grafo e dalla distribuzione globale.

Per il dataset corrente i valori sono rispettivamente 29, 6 e 13.

## 14. Incremental Analysis and State Dependencies

`updateAnalysis()` deve confrontare i nuovi contesti temporale e relazionale con quelli precedenti.

Se cambia il contesto temporale, ricalcolare:

- Temporal Events.
- Weighted Graph.
- Weighted Degrees.
- Adjacency Index.
- Team Ranking.
- Pair Ranking.
- Period Summary.

Se cambia il contesto relazionale, ricalcolare:

- Relational Events.
- Relational Distribution.
- Other Distribution.

Se cambia almeno uno dei due contesti, aggiornare:

- Contextual Events.
- Contextual Summary.
- Neighborhood, se pertinente.
- Opponent Ranking, se pertinente.
- Pair Status, se pertinente.
- Role Distribution, se pertinente.

Se nessun contesto cambia, riutilizzare il modello precedente.

Zoom, panning, drag, hover, apertura degli episodi ed espansione delle classifiche non devono provocare ricalcoli analitici inutili.

Il cambio di solo focus relazionale deve preservare il Graph Model corrente.

Il cambio di solo periodo deve preservare la distribuzione relazionale globale.

Gli aggiornamenti devono produrre uno snapshot coerente prima del rendering delle viste.

## 15. Graph Drawing Design

Il grafo globale contiene 31 nodi e 141 archi.

La densità è circa 30,32%.

Il grado medio non pesato è circa 9,10.

Il grafo non è planare, poiché 141 > 3 × 31 − 6.

Non perseguire quindi un layout planare impossibile.

Sono stati valutati durante la progettazione:

- Tutte barycentric embedding.
- Eades spring embedding.
- Fruchterman–Reingold.
- Kamada–Kawai.
- Magnetic spring algorithms.
- Davidson–Harel.

È stato approvato un **D3-based extended spring embedding**, ispirato ai modelli force-directed trattati durante il corso.

Non affermare che `d3-force` implementi esattamente Eades o Fruchterman–Reingold.

Il modello utilizza:

- Link force.
- Many-body repulsive force.
- Collision force.
- Centering force.

Le molle devono avere lunghezza naturale uniforme e stiffness uniforme.

Il peso degli archi non deve essere utilizzato per determinare la lunghezza naturale o la stiffness.

La repulsione deve essere uniforme, senza dipendenza diretta dal grado pesato.

La collision force utilizza il raggio quantitativo globale del nodo più un padding.

Il layout viene calcolato una sola volta sul grafo completo.

Non rieseguire la simulazione durante il filtraggio temporale o il cambio del focus.

L'inizializzazione deve essere deterministica:

- Ordinamento dei nodi per teamId.
- Ordinamento degli archi per pairKey.
- Inizializzazione phyllotaxis fornita da D3.
- Sorgente di casualità con seed fissato.

Eseguire la simulazione manualmente tramite `simulation.stop()` e `simulation.tick()`.

Terminare quando lo spostamento massimo dei nodi tra due tick consecutivi è al più epsilon, fissato a 0.01 unità del layout.

La convergenza di alpha non garantisce un ottimo geometrico globale.

Le simulazioni devono lavorare su copie degli oggetti analitici, perché D3 modifica direttamente nodi e archi.

Non consentire che `forceLink` sostituisca gli identificatori stringa degli archi del Graph Model originale con riferimenti agli oggetti nodo.

## 16. Persistent Layout and Mental Map

Mantenere due mappe distinte:

- Original positions.
- Current positions.

Entrambe associano teamId a coordinate x e y.

Il drag aggiorna soltanto le coordinate correnti del nodo trascinato.

Gli altri nodi devono mantenere la loro posizione.

Aggiornare la geometria degli archi incidenti e dell'etichetta del nodo trascinato.

Non riattivare la simulazione delle forze durante il drag.

Reset layout ripristina le coordinate originali mediante copie degli oggetti posizione.

Zoom e pan rappresentano trasformazioni del viewport e devono essere indipendenti dalle coordinate persistenti.

Il fit automatico è consentito durante la visualizzazione iniziale del grafo globale.

Non effettuare automaticamente un nuovo fit a ogni cambiamento del contesto temporale o relazionale.

Il comando esplicito Fit view può essere utilizzato dall'utente per adattare il grafo all'area visibile.

Con coordinate fisse, la riduzione del sottoinsieme degli archi non introduce nuovi attraversamenti geometrici tra gli archi conservati.

La riduzione dei raggi quantitativi durante il filtraggio non introduce nuove sovrapposizioni tra i cerchi conservati.

Queste proprietà non garantiscono l'assenza di sovrapposizioni delle etichette, ghost nodes o aree di selezione trasparenti.

## 17. Graph Drawing Evaluation

La valutazione sistematica del layout è prevista nella fase D7.

Metriche approvate:

- GD1 — Node overlap count: numero di coppie di nodi sovrapposti. Complessità O(V²). Obiettivo: zero sovrapposizioni visibili dei nodi nel layout di riferimento.
- GD2 — Edge crossing count: numero di intersezioni proprie tra archi non incidenti. Complessità O(L²).
- GD3 — Node-edge overlap: sovrapposizioni tra nodi e archi non incidenti, considerando distanza punto-segmento, raggio e semispessore dell'arco. Complessità O(VL).
- GD4 — Layout stability: spostamento medio dei nodi comuni tra due contesti. Complessità O(V). Obiettivo: zero per cambiamenti puramente analitici, a viewport invariata.
- GD5 — Label overlap count: sovrapposizioni tra bounding boxes delle etichette. Complessità O(V²).
- GD6 — Execution time: tempo effettivo di calcolo del layout.

GD4 deve essere considerata non applicabile se non esistono nodi comuni.

Il layout di riferimento usa la simulazione force-directed e una rifinitura geometrica deterministica successiva. La rifinitura prova spostamenti locali di un nodo alla volta e accetta solo quelli che riducono le collisioni tra nodi, le sovrapposizioni prolungate tra archi, gli incroci o le sovrapposizioni nodo-arco senza peggiorare gli altri conteggi. Il limite di spostamento si misura rispetto alla posizione iniziale. Il risultato è una soluzione locale e le coordinate ottenute restano persistenti durante le interazioni analitiche.

Il controllo delle sovrapposizioni prolungate considera anche gli archi con un estremo in comune ed esclude il tratto coperto dai nodi. Conta i tratti quasi paralleli (angolo fino a circa 12°) i cui spessori si sovrappongono per almeno 12 unità SVG o per due volte la somma degli spessori, a seconda di quale soglia sia maggiore. Questo controllo è distinto da GD2, che conta gli incroci propri.

Dopo la rifinitura, una rotazione rigida allinea orizzontalmente l'asse principale del layout, preservando distanze e geometria delle intersezioni.

Il nodo più in basso può essere riavvicinato al resto del layout se è isolato verticalmente, ha al massimo due archi incidenti e lo spostamento non peggiora le metriche geometriche.

Non introdurre automaticamente algoritmi di minimizzazione degli attraversamenti senza valutare la necessità.

Le metriche GD1 e GD4 hanno priorità elevata.

GD2 e GD3 riguardano la qualità geometrica.

GD5 riguarda la leggibilità delle etichette.

GD6 riguarda l'efficienza.

Durante D7 confrontare configurazioni delle forze in condizioni controllate, preferibilmente modificando un parametro per volta e mantenendo invariato il seed.

Le configurazioni teoriche proposte durante la progettazione non sono risultati sperimentali e devono essere distinte dai parametri attualmente presenti nel codice D3.

## 18. Architectural and Technological Choices

Architettura: Fully Client-side Web Application.

Non utilizzare backend applicativo, database o API personalizzate.

Tutte le elaborazioni analitiche e grafiche avvengono nel browser.

Lo stack approvato è:

- HTML5.
- CSS.
- Vanilla JavaScript.
- ES Modules nativi.
- D3.js.
- Visual Studio Code.
- Live Server.
- Python + openpyxl per il preprocessing offline.
- Git e GitHub per il versionamento e la collaborazione.

D3 è attualmente collegato tramite CDN con versione fissata:

```
<script src="https://cdn.jsdelivr.net/npm/d3@7.9.0/dist/d3.min.js"></script>
```

I moduli JavaScript accedono alla libreria tramite `globalThis.d3` o un riferimento locale equivalente.

Non introdurre Vite, React, Vue, Redux o altri framework senza una motivazione concreta e approvazione.

Vite era stato inizialmente proposto ma successivamente escluso per utilizzare lo stesso ambiente di sviluppo delle lezioni universitarie.

Lo sviluppo locale avviene aprendo la cartella del progetto in Visual Studio Code e selezionando Go Live mediante l'estensione Live Server.

Non richiedere Node.js per avviare l'applicazione nel browser.

Node.js può essere utilizzato facoltativamente per eseguire test degli algoritmi.

Vitest era stato proposto durante la progettazione, ma i test attuali utilizzano Node.js senza dipendenze aggiuntive.

Il deployment finale potrà avvenire mediante hosting statico, ad esempio GitHub Pages.

Utilizzare percorsi relativi compatibili con una futura pubblicazione in una sottodirectory.

Prima della pubblicazione verificare le condizioni di redistribuzione del dataset, delle note e delle fonti.

L'applicazione attuale richiede una connessione Internet per caricare D3 dalla CDN. Una copia locale della libreria può essere valutata successivamente.

### Rendering Technologies

- Network View: SVG + D3.
- Timeline View: SVG + D3.
- Details Panel: HTML + CSS.
- Header e controlli: HTML + CSS.
- Ranked bar charts: preferibilmente HTML + CSS.

Non introdurre Canvas o WebGL: il dataset è sufficientemente piccolo e SVG offre data binding, gestione degli eventi e selezione diretta dei marks.

### Software Architecture

Utilizzare una Layered Modular Architecture con flusso unidirezionale dei dati.

Componenti:

- Data Layer.
- Analysis Layer.
- Layout Engine.
- State Management.
- Presentation Layer.

Il Data Layer non deve conoscere il DOM.

L'Analysis Layer deve contenere funzioni prevalentemente pure e indipendenti da D3 e dal DOM.

Il Layout Engine deve mantenere separata la geometria dai dati analitici.

Le viste devono ricevere i risultati analitici già elaborati e non duplicare le aggregazioni.

Le viste non devono richiamarsi direttamente tra loro.

Lo State Manager deve coordinare gli aggiornamenti utilizzando azioni esplicite.

Flusso previsto:

User interaction → Dispatch action → Update state → Recompute dependencies → Publish snapshot → Render affected views.

## 19. State Management — Planned D6

Distinguere tre categorie di stato.

### Analytical State

- Temporal context.
- Relational context.

### UI State

- Hovered item.
- Expanded event IDs.
- Expanded rankings.
- Find relation open.
- Draft pair.

Centralizzare soltanto lo stato UI che influenza più componenti.

### Layout State

- Original positions.
- Current positions.
- Viewport transform.

Azioni previste:

- `SET_PERIOD`
- `CLEAR_PERIOD`
- `SELECT_TEAM`
- `SELECT_PAIR`
- `CLEAR_RELATION`
- `OPEN_FIND_RELATION`
- `CONFIRM_FIND_RELATION`
- `CANCEL_FIND_RELATION`
- `RESET_ALL`
- `MOVE_NODE`
- `RESET_LAYOUT`

Eventuali ulteriori azioni geometriche o locali possono essere introdotte se necessarie.

Lo State Store centralizzato definitivo non è ancora implementato.

Attualmente `main.js` contiene un coordinamento temporaneo sufficiente a verificare le selezioni della Network View.

Non considerare tale coordinamento temporaneo come implementazione definitiva di D6.

## 20. Repository Structure

La struttura attuale e quella prevista comprendono:

```
project/
├── data/
│   └── raw/
│       └── THE_HISTORY_OF_CHARGING_THE_MOUND.xlsx
├── docs/
├── public/
│   └── data/
│       └── events_1.json
├── scripts/
│   └── preprocess.py
├── src/
│   ├── data/
│   │   ├── loader.js
│   │   ├── validation.js
│   │   └── indexes.js
│   ├── analysis/
│   │   ├── temporal.js
│   │   ├── graph.js
│   │   ├── relational.js
│   │   ├── rankings.js
│   │   ├── summaries.js
│   │   └── analysisModel.js
│   ├── config/
│   │   └── visualization.js
│   ├── layout/
│   │   ├── forceLayout.js
│   │   ├── positions.js
│   │   └── metrics.js
│   ├── state/
│   │   ├── store.js
│   │   ├── actions.js
│   │   └── reducer.js
│   ├── views/
│   │   ├── network.js
│   │   ├── timeline.js
│   │   └── details.js
│   ├── components/
│   │   ├── controls.js
│   │   ├── tooltip.js
│   │   └── findRelation.js
│   ├── styles/
│   │   ├── base.css
│   │   └── network.css
│   └── main.js
├── tests/
│   ├── analysis.test.mjs
│   └── network.test.mjs
├── index.html
├── README.md
└── .gitignore
```

Questa struttura include anche moduli pianificati per le fasi successive, che potrebbero non esistere ancora.

In particolare, `metrics.js`, i moduli dello State Store, `timeline.js`, `details.js` e i componenti condivisi sono prevalentemente previsti per il lavoro futuro.

Verificare sempre la struttura reale del repository prima di creare nuovi file.

Non creare duplicati di moduli che svolgono già la stessa responsabilità.

Mantenere `public/data/` nonostante l'assenza di Vite, perché separa il dataset destinato all'applicazione dai dati originali.

## 21. Development Roadmap and Current Status

| Phase | Description              | Status                                 |
| ----- | ------------------------ | -------------------------------------- |
| D0    | Project Setup            | Completed                              |
| D1    | Data Layer               | Completed                              |
| D2    | Analysis Layer           | Completed                              |
| D3    | Network View             | Implemented, awaiting local validation |
| D4    | Timeline View            | Not started                            |
| D5    | Details Panel            | Not started                            |
| D6    | Coordinated Views        | Not started                            |
| D7    | Graph Drawing Evaluation | Not started                            |
| D8    | Testing & Refinement     | Not started                            |
| D9    | Deployment               | Not started                            |

Gli sviluppatori hanno confermato il corretto funzionamento di D0, D1 e D2 tramite Go Live.

La fase D3 è l'ultima fase per la quale è stato fornito il codice.

Il codice è stato distribuito attraverso il pacchetto `D3-Network-View.zip`.

Non è ancora stato confermato che tutti i file D3 siano stati copiati nel repository locale o che il grafo venga visualizzato correttamente nel browser.

La prossima attività consiste quindi nell'ispezionare e verificare l'implementazione D3.

Non passare direttamente a D4 presumendo che D3 sia già stata completata.

## 22. D0 — Project Setup

Completato e verificato tramite Go Live.

`index.html` contiene:

- Header con titolo Charging the Mound.
- Sottotitolo Exploring Baseball Confrontations Through Time and Networks.
- Network View.
- Timeline View.
- Details Panel.
- Collegamento a D3 7.9.0.
- Collegamento a `src/styles/base.css`.
- Entry point ES Module `src/main.js`.

Identificatori HTML principali:

- `app-header`
- `dashboard`
- `network-view`
- `network-container`
- `timeline-view`
- `timeline-container`
- `details-view`
- `details-container`

Il layout CSS utilizza CSS Grid:

```
grid-template-columns: repeat(2, minmax(0, 1fr));
grid-template-rows: repeat(2, minmax(0, 1fr));

grid-template-areas:
    "network network"
    "timeline details";
```

Le proporzioni iniziali delle due fasce sono 50/50.

Il Details Panel dispone di scrolling verticale interno.

Il target iniziale è desktop/laptop. L'ottimizzazione completa per smartphone non è una priorità immediata.

## 23. D1 — Data Layer

Completato e verificato tramite Go Live.

File implementati:

- `src/data/loader.js`
- `src/data/validation.js`
- `src/data/indexes.js`

Pacchetto definitivo fornito:

`D1-Data-Layer-updated.zip`

Utilizzare esclusivamente il loader aggiornato che punta a `events_1.json`.

Risultati verificati:

- Event Dataset: 267.
- Team Registry: 31.
- Year Index: 77.
- Team Index: 31.
- Pair Index: 141.
- Year Index references: 267.
- Team Index references: 532.
- Pair Index references: 265.
- Global Distribution sum: 267.
- Indians–Tigers events: 6.

Il numero di riferimenti del Team Index è:

265 × 2 + 2 × 1 = 532.

La validazione è stata completata senza errori né warning per il dataset definitivo.

Gli indici sono stati costruiti e verificati correttamente.

## 24. D2 — Analysis Layer

Completato e verificato tramite Go Live.

Pacchetto fornito:

`D2-Analysis-Layer.zip`

File implementati:

- `temporal.js`
- `graph.js`
- `relational.js`
- `rankings.js`
- `summaries.js`
- `analysisModel.js`

È stato aggiornato anche `src/main.js`.

Test fornito:

`tests/analysis.test.mjs`

Sono state verificate tutte le squadre e tutte le possibili coppie distinte, comprese quelle non documentate.

Sono stati utilizzati sei contesti temporali:

- Intero archivio.

- 1980–1989.

- 1987. \

- 1951. \

- 1966. \

- 1995. \

Il resoconto dei test riporta 2.983 configurazioni o verifiche analitiche. Le combinazioni base dei sei periodi con i 497 possibili focus sono 2.982; il conteggio complessivo include un'ulteriore verifica riportata nel resoconto. Consultare il file di test effettivo prima di attribuire un significato preciso a tale differenza.

I test eseguiti non hanno evidenziato errori.

Comando facoltativo per l'esecuzione dei test, con una versione compatibile di Node.js:

```
node --experimental-default-type=module tests/analysis.test.mjs
```

Non richiedere Node.js per utilizzare la dashboard.

I test verificano, tra le altre proprietà, il risultato dell'algoritmo A9 confrontandolo con una scansione diretta di riferimento.

## 25. D3 — Network View: Latest Implementation

Pacchetto fornito:

`D3-Network-View.zip`

File nuovi o aggiornati:

- `src/config/visualization.js`
- `src/layout/forceLayout.js`
- `src/layout/positions.js`
- `src/views/network.js`
- `src/styles/network.css`
- `src/main.js`
- `tests/network.test.mjs`

È necessario aggiungere a `index.html`, dopo `base.css`:

```
<link rel="stylesheet" href="./src/styles/network.css">
```

Non modificare il Data Layer o l'Analysis Layer per introdurre D3, salvo incompatibilità effettivamente riscontrate.

### `src/config/visualization.js`

Configurazione iniziale introdotta:

```
export const NETWORK = Object.freeze({
    width: 1200,
    height: 480,

    maxRadius: 23,
    maxWidth: 6,

    linkDistance: 95,
    linkStrength: 0.12,
    chargeStrength: -260,

    collisionPadding: 9,
    collisionIterations: 3,

    alphaDecay: 0.0228,
    alphaMin: 0.001,
    maxTicks: 500,

    velocityDecay: 0.4,
    seed: 0.42,
    labelGap: 5,

    neutral: "#829caf",
    selected: "#2563a6",
    neighbor: "#7ca8d0"
});
```

Questi parametri costituiscono una configurazione iniziale, non un risultato della calibrazione sperimentale.

Possono essere modificati durante D7 o in caso di problemi evidenti di leggibilità nella verifica locale.

La funzione `createVisualScales(domains)` costruisce le visual functions globali.

Il pacchetto D3 iniziale usava la radice quadrata del grado pesato normalizzato. L'implementazione attuale usa la compensazione di Flannery descritta nella sezione 10.

Lo spessore è direttamente proporzionale al peso normalizzato.

Gestire correttamente eventuali domini quantitativi nulli o privi di valori positivi.

### `src/layout/forceLayout.js`

Funzione principale:

```
computeReferenceLayout(graph, scales)
```

Verificare eventuali parametri opzionali nel codice effettivo.

La funzione:

- Crea copie dei nodi e degli archi.
- Ordina gli elementi per identificatore.
- Calcola i raggi globali.
- Inizializza `d3.forceSimulation`.
- Arresta la simulazione automatica.
- Configura la sorgente casuale deterministica.
- Configura link, charge, collision e center forces.
- Esegue manualmente i tick.
- Estrae le coordinate risultanti.
- Restituisce le informazioni diagnostiche.

Output principale:

```
{
    positions,
    ticks,
    elapsedMs
}
```

Configurazione della simulazione prevista:

```
d3.forceSimulation(nodes)
    .stop()
    .randomSource(d3.randomLcg(config.seed))
    .force(
        "link",
        d3.forceLink(edges)
            .id(n => n.teamId)
            .distance(config.linkDistance)
            .strength(config.linkStrength)
    )
    .force(
        "charge",
        d3.forceManyBody()
            .strength(config.chargeStrength)
    )
    .force(
        "collision",
        d3.forceCollide(
            n => n.radius + config.collisionPadding
        )
        .strength(1)
        .iterations(config.collisionIterations)
    )
    .force(
        "center",
        d3.forceCenter(
            config.width / 2,
            config.height / 2
        )
    )
    .alpha(1)
    .alphaTarget(0)
    .alphaMin(config.alphaMin)
    .alphaDecay(config.alphaDecay)
    .velocityDecay(config.velocityDecay);
```

La simulazione richiede teoricamente circa 300 tick con la configurazione iniziale. Non trattare questo valore come una misurazione effettiva.

### `src/layout/positions.js`

Funzione principale:

```
createPositions(reference)
```

Metodi principali:

- `get(teamId)`
- `move(teamId, x, y)`
- `reset()`
- `snapshot()`

Le coordinate originali e correnti devono essere mantenute separate.

### `src/views/network.js`

Funzione principale:

```
createNetworkView(container, {
    positions,
    scales,
    teamRegistry,
    onSelect,
    onClear
})
```

Verificare nel sorgente effettivo la presenza di ulteriori opzioni.

Il componente espone almeno:

```
network.render(analysisModel)
```

La Network View utilizza tre livelli SVG:

- Edge layer.
- Node layer.
- Label layer.

I livelli appartengono a un gruppo scene comune per applicare zoom e pan in maniera coerente.

Il data binding utilizza:

- `teamId` per i nodi.
- `pairKey` per gli archi.

Ogni arco è rappresentato mediante un segmento visibile e una hit area trasparente più ampia.

I nodi dispongono analogamente di hit areas indipendenti dal raggio quantitativo.

Le etichette vengono posizionate sotto i nodi e presentano un sottile contorno bianco per migliorare la leggibilità.

Non è ancora implementato un algoritmo completo di rimozione delle sovrapposizioni tra etichette.

Interazioni implementate o predisposte:

- Click su nodo → richiesta di team focus.
- Click su arco → richiesta di pair focus.
- Hover → tooltip con informazioni quantitative.
- Zoom mediante rotellina.
- Pan mediante trascinamento dello sfondo.
- Drag locale dei nodi.
- Clear focus.
- Reset layout.
- Fit view.

Lo zoom utilizza inizialmente un intervallo di scala `[0.15, 8]`.

I controlli e i parametri visuali devono essere verificati nel browser reale.

Il comando Fit view è una scelta implementativa aggiuntiva introdotta in D3.

### `src/main.js`

L'inizializzazione attuale segue concettualmente questa pipeline:

```
const dataset = await loadDataset();

const { warnings } = validateDataset(dataset);

const data = buildIndexes(dataset);

const { overview, domains } = createAnalysis(data);

const scales = createVisualScales(domains);

const layout = computeReferenceLayout(
    overview.graph,
    scales
);

const positions = createPositions(layout.positions);
```

Successivamente viene costruita la Network View e viene renderizzato il modello corrente.

Il coordinamento temporaneo delle selezioni utilizza `updateAnalysis()`.

Le callback della Network View trasmettono identificatori e contesti relazionali, senza eseguire autonomamente aggregazioni.

Esempio:

```
onSelect({
    type: "team",
    teamId: node.teamId
});
```

Esempio:

```
onSelect({
    type: "pair",
    teamA: edge.source,
    teamB: edge.target
});
```

Timeline e Details Panel non sono ancora rappresentazioni complete. Continuano a mostrare principalmente informazioni diagnostiche.

### D3 Testing Status

Sono stati verificati:

- Compatibilità dei moduli con il modello analitico.
- Cardinalità del grafo.
- Proporzionalità delle aree dei nodi.
- Proporzionalità degli spessori degli archi.
- Costanza delle scale globali.
- Memorizzazione delle coordinate.
- Modifica locale delle coordinate.
- Ripristino delle coordinate originali.
- Recupero dei soli archi incidenti.
- Sintassi JavaScript.

Non è stata eseguita la simulazione D3 effettiva nell'ambiente utilizzato per generare il pacchetto, a causa dell'impossibilità di accedere alla CDN.

Non è ancora stata verificata l'interazione SVG nel browser degli sviluppatori.

Non sono ancora state misurate GD1–GD6.

Non considerare il layout corrente ottimizzato, validato o definitivamente calibrato.

## 26. Testing Invariants

Verificare durante lo sviluppo i seguenti invarianti.

I1 — La somma della distribuzione globale deve essere uguale al numero complessivo di eventi.

I2 — La somma dei pesi degli archi deve essere uguale al numero di episodi inter-team nel periodo.

I3 — La somma dei gradi pesati deve essere uguale al doppio della somma dei pesi degli archi.

I4 — L'Adjacency Index deve contenere esattamente gli archi incidenti a ciascun nodo.

I5 — I valori delle classifiche devono corrispondere agli aggregati del Graph Model.

I6 — La somma delle due assegnazioni dei ruoli deve essere uguale al peso della coppia nel periodo.

I7 — La somma della distribuzione relazionale negli anni selezionati deve essere uguale al numero degli episodi contestuali.

I8 — Il coinvolgimento totale di una squadra deve essere uguale alla somma del suo grado pesato e degli episodi non inter-team che la coinvolgono.

I9 — Invertire l'ordine delle due squadre di una coppia non deve modificare la relazione, il peso o gli episodi restituiti. Le etichette delle assegnazioni dei ruoli possono essere riordinate coerentemente.

I10 — Il cambio del solo focus relazionale non deve modificare pesi, gradi, topologia o coordinate persistenti.

I1–I9 e la componente analitica di I10 sono stati verificati durante D2 nei casi esaminati.

La componente geometrica di I10 deve essere verificata durante D3, D6 e D7.

Casi limite da testare:

- Periodo con zero episodi.
- Singolo anno.
- Intero archivio.
- Squadra inattiva nel periodo.
- Coppia inattiva nel periodo ma documentata nell'archivio.
- Coppia mai documentata.
- Inversione degli estremi di una coppia.
- Ex aequo nelle classifiche.
- Episodi particolari.
- Cambio di solo periodo.
- Cambio di solo focus.
- Drag e reset del layout.
- Ripetibilità del layout con lo stesso seed.
- Ridimensionamento del browser.
- Percorsi relativi in hosting statico.

Non considerare i test eseguiti su un insieme finito di casi come una dimostrazione assoluta dell'assenza di bug.

## 27. Next Immediate Task — Validate D3

Prima di procedere con D4, verificare la Network View effettiva.

Checklist operativa:

1. Controllare che i file del pacchetto D3 siano stati inseriti nelle directory corrette.
2. Verificare che `src/main.js` sia quello aggiornato per D3.
3. Verificare il collegamento di `network.css` in `index.html`.
4. Avviare l'applicazione tramite Go Live.
5. Controllare eventuali errori nella console.
6. Verificare la presenza di 31 nodi e 141 archi.
7. Verificare che Tigers abbia il raggio massimo coerente con grado pesato 29.
8. Verificare che Indians–Tigers abbia lo spessore massimo coerente con peso 6.
9. Verificare il click su un nodo.
10. Verificare che vengano evidenziati soltanto gli archi incidenti al nodo selezionato.
11. Verificare il click su un arco.
12. Verificare Clear focus.
13. Verificare zoom e panning.
14. Verificare il drag locale senza spostare gli altri nodi.
15. Verificare Reset layout.
16. Verificare Fit view.
17. Valutare leggibilità, dimensioni dei marks e sovrapposizioni delle etichette.
18. Verificare numero di tick, tempo di layout e presenza di 31 coordinate.
19. Confermare che gli aggregati analitici rimangano invariati.

Il messaggio finale atteso nella console è:

`Network View initialized successfully.`

Non presumere che tale messaggio sia già stato osservato.

L'ultima richiesta formulata agli sviluppatori era di mostrare uno screenshot del grafo ottenuto tramite Go Live, per valutarne la leggibilità prima di proseguire.

Se sono presenti problemi, correggere prima D3 con modifiche circoscritte.

Non anticipare l'intera calibrazione GD1–GD6, salvo problemi che impediscano di continuare lo sviluppo.

## 28. Planned D4 — Timeline View

Dopo la verifica di D3, implementare la Timeline View in un modulo dedicato, indicativamente:

`src/views/timeline.js`

Aggiungere eventualmente:

`src/styles/timeline.css`

Utilizzare SVG e D3.

Input principali:

- `data.minYear`
- `data.maxYear`
- `data.Y`
- `data.globalDistribution`
- `analysisModel.relationalDistribution`
- `analysisModel.otherDistribution`
- `analysisModel.state.temporal`
- `domains.maxAnnualCount`

La Timeline deve utilizzare i risultati già calcolati dal Data Layer e dall'Analysis Layer.

Non ricalcolare autonomamente gli episodi annuali.

Prevedere:

- Scala temporale annuale.
- Asse orizzontale.
- Asse quantitativo.
- Barre contestuali impilate.
- Brushing inclusivo sugli anni.
- Selezionabilità degli anni vuoti.
- Tooltip.
- Clear period.
- Callback per comunicare il periodo selezionato.
- Aggiornamenti senza loop ricorsivi del brushing programmatico.
- Conservazione del focus relazionale durante i cambiamenti temporali.

Mantenere la compatibilità con il coordinamento temporaneo di D3, senza introdurre prematuramente lo State Store definitivo.

Non modificare le coordinate della Network View durante il brushing.

## 29. Planned D5 — Details Panel

Implementare il pannello dei dettagli utilizzando HTML e CSS, alimentato dagli aggregati già disponibili nell'Analysis Model.

Modulo previsto:

`src/views/details.js`

Supportare:

- Overview summary.
- Period summary.
- Team summary.
- Pair summary.
- Team ranking.
- Pair ranking.
- Opponent ranking.
- Top 5 con ex aequo.
- Espansione delle classifiche.
- Distribuzione dei ruoli.
- Elenco cronologico degli episodi.
- Espansione dei dettagli degli eventi.
- Collegamenti alle fonti.
- Stati vuoti espliciti.

Le righe delle classifiche possono diventare interattive per selezionare squadre o coppie, rispettando il flusso centralizzato delle azioni.

Utilizzare inserimento sicuro del testo nel DOM per note e attributi provenienti dal dataset. Evitare di inserire contenuti esterni direttamente tramite HTML non sanitizzato.

I collegamenti alle fonti devono utilizzare URL validati HTTP/HTTPS.

## 30. Planned D6 — Coordinated Views

Implementare lo State Store definitivo e i componenti di controllo condivisi.

Eliminare progressivamente il coordinamento temporaneo in `main.js`, mantenendo `main.js` principalmente come entry point e orchestratore dell'inizializzazione.

Realizzare il collegamento completo tra:

- Network View.
- Timeline View.
- Details Panel.
- Header.
- Find relation.
- Clear period.
- Clear relation.
- Reset all.

Garantire che ogni modifica produca un unico contesto analitico coerente per tutte le viste.

Utilizzare Enter–Update–Exit e identificatori stabili per preservare l'identità grafica degli elementi.

Non ricreare l'intera dashboard a ogni interazione.

## 31. Planned D7–D9

D7 — Graph Drawing Evaluation:

- Implementare le metriche GD1–GD6.
- Misurare il layout effettivo.
- Confrontare configurazioni controllate.
- Calibrare le forze.
- Valutare la necessità di migliorare il label placement.
- Verificare la riproducibilità.
- Documentare risultati e compromessi.

D8 — Testing & Refinement:

- Unit testing.
- Integration testing.
- System testing.
- Validazione dei macrotask M1–M4.
- Verifica degli invarianti.
- Verifica delle codifiche visive.
- Controlli di accessibilità e usabilità.
- Correzione delle incongruenze.
- Misurazione delle prestazioni effettive.

D9 — Deployment:

- Verifica della struttura del repository.
- Verifica dei percorsi relativi.
- Verifica delle condizioni di redistribuzione del dataset.
- Eventuale distribuzione locale di D3.
- Pubblicazione su hosting statico.
- Generazione di un link condivisibile.
- Aggiornamento del README e delle istruzioni per la riproduzione del progetto.

## 32. Final Development Principles

Il progetto deve rimanere coerente con tre principi fondamentali:

1. **Semantic correctness:** ogni rappresentazione deve avere un significato preciso rispetto al dataset e ai task.
2. **Computational consistency:** tutte le viste devono derivare dagli stessi aggregati e dallo stesso contesto analitico.
3. **Visual stability:** le interazioni devono preservare le scale quantitative e la mental map dell'utente.

La correttezza dei dati e degli algoritmi ha priorità rispetto all'estetica.

La leggibilità e l'utilità per i task hanno priorità rispetto alla complessità tecnologica.

La semplicità architetturale ha priorità rispetto all'introduzione di strumenti non necessari.

Lo stato attuale del progetto è D3 — Network View, con implementazione fornita ma verifica locale ancora da completare.

Prima di effettuare nuove modifiche, ispezionare il repository reale, confrontarlo con questo documento, individuare eventuali differenze e utilizzare il codice effettivamente presente come riferimento operativo.

Questo documento consolida il contesto e le decisioni delle conversazioni precedenti. Non sostituisce la verifica dei sorgenti, dei file di test, della documentazione progettuale e dei risultati effettivamente ottenuti nel browser.
