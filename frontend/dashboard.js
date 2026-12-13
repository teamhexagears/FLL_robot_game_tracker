const runFilter = document.getElementById('runFilter');
const dashboardStatus = document.getElementById('dashboardStatus');
const missionsCsvInput = document.getElementById('missionsCsv');
const resultsCsvInput = document.getElementById('resultsCsv');
const jsonInput = document.getElementById('jsonBackup');
const importCsvButton = document.getElementById('importCsvButton');
const importJsonButton = document.getElementById('importJsonButton');
const exportJsonButton = document.getElementById('exportJsonButton');

const elements = {
  runCount: document.getElementById('runCount'),
  averageScore: document.getElementById('averageScore'),
  averageTime: document.getElementById('averageTime'),
  averageScorePerSecond: document.getElementById('averageScorePerSecond'),
  successRate: document.getElementById('successRate'),
  missionRows: document.getElementById('missionPerformanceRows'),
  runRows: document.getElementById('runPerformanceRows')
};

let runs = [];

function setDashboardStatus(message, isError = false) {
  dashboardStatus.textContent = message;
  dashboardStatus.classList.toggle('error', isError);
}

function average(values) {
  if (!values.length) return 0;
  return values.reduce((total, value) => total + value, 0) / values.length;
}

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return 'N/A';
  const roundedSeconds = Math.round(seconds);
  return `${Math.floor(roundedSeconds / 60)}:${String(roundedSeconds % 60).padStart(2, '0')}`;
}

function getRunMetrics(run) {
  const score = run.rows.reduce((total, row) => total + Number(row.score || 0), 0);
  const elapsedValues = run.rows.map((row) => Number(row.elapsedSeconds)).filter(Number.isFinite);
  const duration = elapsedValues.length ? Math.max(...elapsedValues) : null;
  return {
    ...run,
    score,
    duration,
    scorePerSecond: duration && duration > 0 ? score / duration : null
  };
}

function getRunsFromStorage() {
  return FLLStorage.getRuns().map(getRunMetrics).sort((first, second) => (
    first.attemptNumber - second.attemptNumber
  ));
}

function getFilteredRuns() {
  const selectedRun = runFilter.value;
  return selectedRun === 'all'
    ? runs
    : runs.filter((run) => run.rows.some((row) => String(row.runNumber) === selectedRun));
}

function updateRunFilter() {
  const selectedRun = runFilter.value;
  const runNumbers = [...new Set(runs.flatMap((run) => run.rows.map((row) => String(row.runNumber || 'N/A'))))]
    .sort((first, second) => {
      if (first === 'N/A') return 1;
      if (second === 'N/A') return -1;
      return Number(first) - Number(second);
    });

  runFilter.replaceChildren();
  runFilter.add(new Option('All runs', 'all'));
  runNumbers.forEach((runNumber) => {
    runFilter.add(new Option(runNumber === 'N/A' ? 'Unscheduled' : `Run ${runNumber}`, runNumber));
  });
  runFilter.value = runNumbers.includes(selectedRun) ? selectedRun : 'all';
  runFilter.disabled = false;
}

function renderSummary(filteredRuns) {
  const rows = filteredRuns.flatMap((run) => run.rows);
  const durations = filteredRuns.map((run) => run.duration).filter(Number.isFinite);
  const efficiencies = filteredRuns.map((run) => run.scorePerSecond).filter(Number.isFinite);
  const successCount = rows.filter((row) => row.result === true).length;
  elements.runCount.textContent = filteredRuns.length;
  elements.averageScore.textContent = average(filteredRuns.map((run) => run.score)).toFixed(1);
  elements.averageTime.textContent = formatTime(average(durations));
  elements.averageScorePerSecond.textContent = average(efficiencies).toFixed(2);
  elements.successRate.textContent = rows.length ? `${Math.round(successCount / rows.length * 100)}%` : '0%';
}

function renderRunTable(filteredRuns) {
  elements.runRows.replaceChildren();
  if (!filteredRuns.length) {
    elements.runRows.innerHTML = '<tr><td class="empty-table" colspan="5">No saved runs available.</td></tr>';
    return;
  }
  filteredRuns.slice().reverse().forEach((run) => {
    const runNumbers = [...new Set(run.rows.map((row) => row.runNumber))].join(', ');
    const row = document.createElement('tr');
    const values = [
      run.attemptNumber,
      runNumbers || 'N/A',
      run.score,
      formatTime(run.duration),
      run.scorePerSecond === null ? 'N/A' : run.scorePerSecond.toFixed(2)
    ];
    values.forEach((value, index) => {
      const cell = document.createElement('td');
      if (index === 0) cell.className = 'run-number-cell';
      cell.textContent = value;
      row.appendChild(cell);
    });
    elements.runRows.appendChild(row);
  });
}

function renderMissionPerformance(filteredRuns) {
  const missions = new Map();
  filteredRuns.flatMap((run) => run.rows).forEach((row) => {
    const key = row.missionId || row.missionName;
    if (!missions.has(key)) {
      missions.set(key, { missionId: row.missionId, missionName: row.missionName, attempts: [], scores: [], times: [] });
    }
    const mission = missions.get(key);
    mission.attempts.push(row);
    mission.scores.push(Number(row.score || 0));
    if (Number.isFinite(Number(row.elapsedSeconds))) mission.times.push(Number(row.elapsedSeconds));
  });

  const sortedMissions = [...missions.values()].sort((first, second) => (
    first.missionId.localeCompare(second.missionId, undefined, { numeric: true })
  ));
  elements.missionRows.replaceChildren();
  if (!sortedMissions.length) {
    elements.missionRows.innerHTML = '<tr><td class="empty-table" colspan="5">No mission data available.</td></tr>';
    return;
  }

  sortedMissions.forEach((mission) => {
    const successes = mission.attempts.filter((row) => row.result === true).length;
    const row = document.createElement('tr');
    const values = [
      `${mission.missionId} - ${mission.missionName}`,
      mission.attempts.length,
      `${Math.round(successes / mission.attempts.length * 100)}%`,
      average(mission.scores).toFixed(1),
      formatTime(average(mission.times))
    ];
    values.forEach((value, index) => {
      const cell = document.createElement('td');
      if (index === 0) cell.className = 'mission-name-cell';
      cell.textContent = value;
      row.appendChild(cell);
    });
    elements.missionRows.appendChild(row);
  });
}

function prepareCanvas(canvas) {
  const rect = canvas.getBoundingClientRect();
  const pixelRatio = window.devicePixelRatio || 1;
  canvas.width = Math.max(1, Math.round(rect.width * pixelRatio));
  canvas.height = Math.max(1, Math.round(rect.height * pixelRatio));
  const context = canvas.getContext('2d');
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  context.clearRect(0, 0, rect.width, rect.height);
  return { context, width: rect.width, height: rect.height };
}

function drawAxes(context, width, height, maxValue, labels) {
  const padding = { top: 20, right: 16, bottom: 42, left: 48 };
  const plotWidth = width - padding.left - padding.right;
  const plotHeight = height - padding.top - padding.bottom;
  context.strokeStyle = '#d9e5dc';
  context.fillStyle = '#5a6c63';
  context.font = '12px Arial';
  context.lineWidth = 1;
  for (let index = 0; index <= 4; index += 1) {
    const y = padding.top + plotHeight * index / 4;
    context.beginPath();
    context.moveTo(padding.left, y);
    context.lineTo(width - padding.right, y);
    context.stroke();
    context.textAlign = 'right';
    context.textBaseline = 'middle';
    context.fillText(String(Math.round(maxValue * (4 - index) / 4)), padding.left - 8, y);
  }
  const labelStep = Math.max(1, Math.ceil(labels.length / 8));
  labels.forEach((label, index) => {
    if (index % labelStep !== 0 && index !== labels.length - 1) return;
    const x = padding.left + plotWidth * (labels.length === 1 ? 0.5 : index / (labels.length - 1));
    context.textAlign = 'center';
    context.textBaseline = 'top';
    context.fillText(label, x, height - padding.bottom + 10);
  });
  return { ...padding, plotWidth, plotHeight };
}

function drawLineChart(canvas, filteredRuns) {
  const empty = document.getElementById('scoreTrendEmpty');
  empty.classList.toggle('visible', !filteredRuns.length);
  canvas.hidden = !filteredRuns.length;
  if (!filteredRuns.length) return;
  const { context, width, height } = prepareCanvas(canvas);
  const values = filteredRuns.map((run) => run.score);
  const maxValue = Math.max(10, ...values);
  const labels = filteredRuns.map((run) => `#${run.attemptNumber}`);
  const plot = drawAxes(context, width, height, maxValue, labels);
  context.strokeStyle = '#1f7a4d';
  context.fillStyle = '#1f7a4d';
  context.lineWidth = 3;
  context.beginPath();
  values.forEach((value, index) => {
    const x = plot.left + plot.plotWidth * (filteredRuns.length === 1 ? 0.5 : index / (filteredRuns.length - 1));
    const y = plot.top + plot.plotHeight * (1 - value / maxValue);
    if (index === 0) context.moveTo(x, y);
    else context.lineTo(x, y);
  });
  context.stroke();
  values.forEach((value, index) => {
    const x = plot.left + plot.plotWidth * (filteredRuns.length === 1 ? 0.5 : index / (filteredRuns.length - 1));
    const y = plot.top + plot.plotHeight * (1 - value / maxValue);
    context.beginPath();
    context.arc(x, y, 4, 0, Math.PI * 2);
    context.fill();
  });
}

function drawBarChart(canvas, emptyId, values, labels, color) {
  const empty = document.getElementById(emptyId);
  empty.classList.toggle('visible', !values.length);
  canvas.hidden = !values.length;
  if (!values.length) return;
  const { context, width, height } = prepareCanvas(canvas);
  const maxValue = Math.max(1, ...values);
  const plot = drawAxes(context, width, height, maxValue, labels);
  const slotWidth = plot.plotWidth / values.length;
  const barWidth = Math.min(48, slotWidth * 0.62);
  context.fillStyle = color;
  values.forEach((value, index) => {
    const barHeight = plot.plotHeight * value / maxValue;
    const x = plot.left + slotWidth * index + (slotWidth - barWidth) / 2;
    const y = plot.top + plot.plotHeight - barHeight;
    context.fillRect(x, y, barWidth, barHeight);
  });
}

function renderDashboard() {
  const filteredRuns = getFilteredRuns();
  renderSummary(filteredRuns);
  renderRunTable(filteredRuns);
  renderMissionPerformance(filteredRuns);
  drawLineChart(document.getElementById('scoreTrendChart'), filteredRuns);
  drawBarChart(
    document.getElementById('scoreByRunChart'),
    'scoreByRunEmpty',
    filteredRuns.map((run) => run.score),
    filteredRuns.map((run) => `#${run.attemptNumber}`),
    '#1f7a4d'
  );
  drawBarChart(
    document.getElementById('efficiencyChart'),
    'efficiencyEmpty',
    filteredRuns.map((run) => run.scorePerSecond || 0),
    filteredRuns.map((run) => `#${run.attemptNumber}`),
    '#d4972a'
  );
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
    setDashboardStatus('Select both exported Missions and Results CSV files.', true);
    return;
  }
  try {
    const [missionsCsv, resultsCsv] = await Promise.all([
      readFile(missionsCsvInput.files[0]),
      readFile(resultsCsvInput.files[0])
    ]);
    FLLStorage.importCsvFiles(missionsCsv, resultsCsv);
    runs = getRunsFromStorage();
    updateRunFilter();
    renderDashboard();
    setDashboardStatus('Imported Missions and Results CSV files.');
  } catch (error) {
    setDashboardStatus(error.message, true);
  }
}

async function importJson() {
  if (!jsonInput.files[0]) {
    setDashboardStatus('Select a JSON backup file.', true);
    return;
  }
  try {
    FLLStorage.importJson(await readFile(jsonInput.files[0]));
    runs = getRunsFromStorage();
    updateRunFilter();
    renderDashboard();
    setDashboardStatus('Restored the JSON backup.');
  } catch (error) {
    setDashboardStatus(error.message, true);
  }
}

function exportJson() {
  try {
    FLLStorage.downloadText(
      FLLStorage.exportJson(),
      `fll-tracker-backup-${new Date().toISOString().slice(0, 10)}.json`,
      'application/json'
    );
    setDashboardStatus('Downloaded a JSON backup.');
  } catch (error) {
    setDashboardStatus(error.message, true);
  }
}

function loadDashboard() {
  try {
    runs = getRunsFromStorage();
    updateRunFilter();
    renderDashboard();
    setDashboardStatus(runs.length
      ? `Loaded ${runs.length} locally saved runs.`
      : 'No saved runs yet. Import CSV files or a JSON backup.');
  } catch (error) {
    setDashboardStatus(error.message, true);
  }
}

importCsvButton.addEventListener('click', importCsv);
importJsonButton.addEventListener('click', importJson);
exportJsonButton.addEventListener('click', exportJson);
runFilter.addEventListener('change', renderDashboard);
window.addEventListener('resize', renderDashboard);
loadDashboard();
