const DATASET_URL = new URL("../../public/data/events_1_simple.json", import.meta.url);
// Carica events_1_simple.json nel browser e restituisce a main.js l’oggetto JavaScript con i dati dell’archivio.
export async function loadDataset() {
    try {
        const dataset = await globalThis.d3.json(DATASET_URL.href);
        if (!dataset) throw new Error("Dataset is empty.");
        return dataset;
    } catch (error) {
        throw new Error(`Unable to load dataset: ${error.message}`, { cause: error });
    }
}
