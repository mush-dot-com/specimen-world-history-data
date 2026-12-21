import { listWorldHistoryDatasets } from "specimen-world-history-data/node";
const datasets = listWorldHistoryDatasets();
console.log(datasets.length, datasets[0].datasetId);
