const missionsCsvInput = document.getElementById('missionsCsv');
const resultsCsvInput = document.getElementById('resultsCsv');
const jsonInput = document.getElementById('jsonBackup');
const dataToolsStatus = document.getElementById('dataToolsStatus');

function setDataToolsStatus(message, isError = false) {
  dataToolsStatus.textContent = message;
  dataToolsStatus.classList.toggle('error', isError);
}

function readFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error(`Unable to read ${file.name}.`));
    reader.readAsText(file);
  });
}

async function importCsv() {
  if (!missionsCsvInput.files[0] || !resultsCsvInput.files[0]) {
    setDataToolsStatus('Select both exported Missions and Results CSV files.', true);
    return;
  }
  try {
    const [missionsCsv, resultsCsv] = await Promise.all([
      readFile(missionsCsvInput.files[0]),
      readFile(resultsCsvInput.files[0])
    ]);
    FLLStorage.importCsvFiles(missionsCsv, resultsCsv);
    setDataToolsStatus('Imported Missions and Results CSV files.');
  } catch (error) {
    setDataToolsStatus(error.message, true);
  }
}

async function importJson() {
  if (!jsonInput.files[0]) {
    setDataToolsStatus('Select a JSON backup file.', true);
    return;
  }
  try {
    FLLStorage.importJson(await readFile(jsonInput.files[0]));
    setDataToolsStatus('Restored the JSON backup.');
  } catch (error) {
    setDataToolsStatus(error.message, true);
  }
}

function exportJson() {
  try {
    FLLStorage.downloadText(
      FLLStorage.exportJson(),
      `fll-tracker-backup-${new Date().toISOString().slice(0, 10)}.json`,
      'application/json'
    );
    setDataToolsStatus('Downloaded a JSON backup.');
  } catch (error) {
    setDataToolsStatus(error.message, true);
  }
}

document.getElementById('importCsvButton').addEventListener('click', importCsv);
document.getElementById('importJsonButton').addEventListener('click', importJson);
document.getElementById('exportJsonButton').addEventListener('click', exportJson);
