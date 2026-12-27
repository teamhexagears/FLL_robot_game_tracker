const status = document.getElementById('resultsSheetStatus');
const rowsBody = document.getElementById('resultsSheetRows');

function displayValue(value) {
  return value === null || value === undefined || value === '' ? '' : String(value);
}

function renderResultsSheet() {
  rowsBody.replaceChildren();
  const runs = FLLStorage.getRuns().sort((first, second) => second.attemptNumber - first.attemptNumber);
  if (!runs.length) {
    rowsBody.innerHTML = '<tr><td class="empty-table" colspan="8">No saved results available.</td></tr>';
    status.textContent = 'No saved results available.';
    return;
  }

  let rowCount = 0;
  runs.forEach((run) => {
    run.rows.forEach((row) => {
      rowCount += 1;
      const tableRow = document.createElement('tr');
      const values = [
        run.attemptNumber,
        displayValue(row.runNumber),
        displayValue(row.missionId),
        displayValue(row.missionName),
        row.result === true ? 'TRUE' : 'FALSE',
        displayValue(row.score),
        displayValue(row.elapsedSeconds),
        displayValue(row.sincePreviousSeconds)
      ];
      values.forEach((value) => {
        const cell = document.createElement('td');
        cell.textContent = value;
        tableRow.appendChild(cell);
      });
      rowsBody.appendChild(tableRow);
    });
  });
  status.textContent = `Loaded ${rowCount} result rows from ${runs.length} attempts.`;
}

document.getElementById('downloadResultsButton').addEventListener('click', () => {
  try {
    FLLStorage.downloadText(
      FLLStorage.exportResultsCsv(),
      'Results.csv',
      'text/csv;charset=utf-8'
    );
    status.textContent = 'Downloaded Results.csv.';
  } catch (error) {
    status.textContent = error.message;
  }
});

try {
  renderResultsSheet();
} catch (error) {
  status.textContent = error.message;
  rowsBody.innerHTML = '<tr><td class="empty-table" colspan="8">Could not load saved results.</td></tr>';
}
