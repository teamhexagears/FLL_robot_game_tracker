const missionsCsvInput = document.getElementById('missionsCsv');
const resultsCsvInput = document.getElementById('resultsCsv');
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

function downloadMissionsCsv() {
  try {
    FLLStorage.downloadText(FLLStorage.exportMissionsCsv(), 'Missions.csv', 'text/csv;charset=utf-8');
    setDataToolsStatus('Downloaded Missions.csv. Export Results.csv as well to transfer all data.');
  } catch (error) {
    setDataToolsStatus(error.message, true);
  }
}

function downloadResultsCsv() {
  try {
    FLLStorage.downloadText(FLLStorage.exportResultsCsv(), 'Results.csv', 'text/csv;charset=utf-8');
    setDataToolsStatus('Downloaded Results.csv. Export Missions.csv as well to transfer all data.');
  } catch (error) {
    setDataToolsStatus(error.message, true);
  }
}

document.getElementById('importCsvButton').addEventListener('click', importCsv);
document.getElementById('exportMissionsCsvButton').addEventListener('click', downloadMissionsCsv);
document.getElementById('exportResultsCsvButton').addEventListener('click', downloadResultsCsv);
