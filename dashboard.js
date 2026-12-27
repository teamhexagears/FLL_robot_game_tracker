const runFilter = document.getElementById('runFilter');
const dashboardStatus = document.getElementById('dashboardStatus');
const RUN_CHART_COLORS = ['#d64545', '#e68622', '#d2a52c', '#288a5b', '#3478b8', '#865bb0', '#8c564b'];

const elements = {
  runCount: document.getElementById('runCount'),
  averageScore: document.getElementById('averageScore'),
  averageTime: document.getElementById('averageTime'),
  averageScorePerSecond: document.getElementById('averageScorePerSecond'),
  successRate: document.getElementById('successRate'),
  missionRows: document.getElementById('missionPerformanceRows'),
  runRows: document.getElementById('runPerformanceRows'),
  matrixHeader: document.getElementById('resultMatrixHeader'),
  matrixRows: document.getElementById('resultMatrixRows')
};

let runs = [];
let completionHoverIndex = null;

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

function getRunNumber(row) {
  return String(row.runNumber || 'N/A').trim().toUpperCase() === 'N/A'
    ? 'N/A'
    : String(row.runNumber);
}

function renderRunTable(filteredRuns) {
  const runGroups = getRunGroups(filteredRuns);
  elements.runRows.replaceChildren();
  if (!runGroups.length) {
    elements.runRows.innerHTML = '<tr><td class="empty-table" colspan="3">No run data available.</td></tr>';
    return;
  }
  runGroups.forEach((run) => {
    const row = document.createElement('tr');
    const values = [
      run.runNumber === 'N/A' ? 'Unscheduled' : `Run ${run.runNumber}`,
      run.averageScore.toFixed(1),
      formatTime(run.averageDuration)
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

function getRunGroups(filteredRuns) {
  const groups = new Map();
  filteredRuns.forEach((attempt) => {
    const attemptGroups = new Map();
    attempt.rows.forEach((row) => {
      const runNumber = getRunNumber(row);
      if (!attemptGroups.has(runNumber)) attemptGroups.set(runNumber, []);
      attemptGroups.get(runNumber).push(row);
    });

    attemptGroups.forEach((rows, runNumber) => {
      const key = runNumber;
      if (!groups.has(key)) groups.set(key, { runNumber, scores: [], durations: [] });
      const group = groups.get(key);
      group.scores.push(rows.reduce((total, row) => total + Number(row.score || 0), 0));
      const missionIntervals = rows
        .filter((row) => row.sincePreviousSeconds !== null && row.sincePreviousSeconds !== '')
        .map((row) => Number(row.sincePreviousSeconds))
        .filter((seconds) => Number.isFinite(seconds) && seconds >= 0);
      if (missionIntervals.length === rows.length) {
        group.durations.push(missionIntervals.reduce((total, seconds) => total + seconds, 0));
      }
    });
  });

  return [...groups.values()]
    .map((group) => ({
      ...group,
      averageScore: average(group.scores),
      averageDuration: group.durations.length ? average(group.durations) : null,
      scorePerSecond: group.durations.length && average(group.durations) > 0
        ? average(group.scores) / average(group.durations)
        : null
    }))
    .sort((first, second) => {
      if (first.runNumber === 'N/A') return 1;
      if (second.runNumber === 'N/A') return -1;
      return Number(first.runNumber) - Number(second.runNumber);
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

function renderResultMatrix(filteredRuns) {
  const missions = FLLStorage.getMissions()
    .map((mission) => ({ missionId: mission.missionId }));
  elements.matrixHeader.replaceChildren();
  ['Missions', ...missions.map((mission) => mission.missionId)].forEach((label) => {
    const header = document.createElement('th');
    header.scope = 'col';
    header.textContent = label;
    elements.matrixHeader.appendChild(header);
  });

  elements.matrixRows.replaceChildren();
  if (!filteredRuns.length) {
    const row = document.createElement('tr');
    row.innerHTML = `<td class="empty-table" colspan="${missions.length + 1}">No run data available.</td>`;
    elements.matrixRows.appendChild(row);
    return;
  }

  filteredRuns.forEach((attempt) => {
    const resultsByMission = new Map(attempt.rows.map((row) => [row.missionId, row]));
    const row = document.createElement('tr');
    const attemptCell = document.createElement('th');
    attemptCell.scope = 'row';
    attemptCell.textContent = `Attempt ${attempt.attemptNumber}`;
    row.appendChild(attemptCell);
    missions.forEach((mission) => {
      const cell = document.createElement('td');
      const result = resultsByMission.get(mission.missionId);
      if (!result) {
        cell.textContent = '—';
        cell.className = 'matrix-missing';
      } else if (result.result === true) {
        cell.textContent = '✓';
        cell.className = 'matrix-success';
      } else {
        cell.textContent = 'X';
        cell.className = 'matrix-false';
      }
      row.appendChild(cell);
    });
    elements.matrixRows.appendChild(row);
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

function drawAxes(context, width, height, maxValue, labels, formatValue = (value) => String(Math.round(value))) {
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
    context.fillText(formatValue(maxValue * (4 - index) / 4), padding.left - 8, y);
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

function getRunSeries(filteredRuns, getValue) {
  const runNumbers = [...new Set(filteredRuns.flatMap((attempt) => attempt.rows.map(getRunNumber)))]
    .sort((first, second) => {
      if (first === 'N/A') return 1;
      if (second === 'N/A') return -1;
      return Number(first) - Number(second);
    });

  return runNumbers.map((runNumber, index) => ({
    label: runNumber === 'N/A' ? 'Unscheduled' : `Run ${runNumber}`,
    color: runNumber === 'N/A'
      ? '#000000'
      : RUN_CHART_COLORS[index % RUN_CHART_COLORS.length],
    values: filteredRuns.map((attempt) => getValue(attempt.rows
      .filter((row) => getRunNumber(row) === runNumber)))
  }));
}

function renderChartLegend(legendId, series) {
  const legend = document.getElementById(legendId);
  legend.replaceChildren();
  series.forEach((line, seriesIndex) => {
    const item = document.createElement('span');
    item.className = 'chart-legend-item';
    const swatch = document.createElement('span');
    swatch.className = 'chart-legend-swatch';
    swatch.style.backgroundColor = line.color;
    swatch.setAttribute('aria-hidden', 'true');
    const label = document.createElement('span');
    label.textContent = line.label;
    item.append(swatch, label);
    if (legendId === 'completionLegend') {
      item.addEventListener('mouseenter', () => {
        completionHoverIndex = seriesIndex;
        const canvas = document.getElementById('completionByAttemptChart');
        const data = canvas.completionHoverData;
        if (data) {
          drawLineChart(canvas, data.emptyId, data.labels, data.series, data.maxValue, data.formatValue, seriesIndex);
        }
      });
      item.addEventListener('mouseleave', () => {
        completionHoverIndex = null;
        const canvas = document.getElementById('completionByAttemptChart');
        const data = canvas.completionHoverData;
        if (data) {
          drawLineChart(canvas, data.emptyId, data.labels, data.series, data.maxValue, data.formatValue, null);
        }
      });
    }
    legend.appendChild(item);
  });
  legend.hidden = !series.length;
}

function drawLineChart(canvas, emptyId, labels, series, maxValue, formatValue, highlightedIndex = null) {
  const empty = document.getElementById(emptyId);
  const visibleSeries = series.filter((line) => line.values.length);
  empty.classList.toggle('visible', !visibleSeries.length);
  canvas.hidden = !visibleSeries.length;
  if (!visibleSeries.length) return;
  const { context, width, height } = prepareCanvas(canvas);
  const chartMaxValue = maxValue || Math.max(1, ...visibleSeries.flatMap((line) => line.values));
  const plot = drawAxes(context, width, height, chartMaxValue, labels, formatValue);
  const hitboxes = [];
  visibleSeries.forEach((line, seriesIndex) => {
    const isHighlighted = highlightedIndex === null || highlightedIndex === seriesIndex;
    context.globalAlpha = isHighlighted ? 1 : 0.18;
    context.strokeStyle = line.color;
    context.fillStyle = line.color;
    context.lineWidth = highlightedIndex === seriesIndex ? 5 : 3;
    context.beginPath();
    line.values.forEach((value, index) => {
      const x = plot.left + plot.plotWidth * (labels.length === 1 ? 0.5 : index / (labels.length - 1));
      const y = plot.top + plot.plotHeight * (1 - value / chartMaxValue);
      if (index === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    });
    context.stroke();
    line.values.forEach((value, index) => {
      const x = plot.left + plot.plotWidth * (labels.length === 1 ? 0.5 : index / (labels.length - 1));
      const y = plot.top + plot.plotHeight * (1 - value / chartMaxValue);
      context.beginPath();
      context.arc(x, y, 4, 0, Math.PI * 2);
      context.fill();
      hitboxes.push({ x, y, seriesIndex });
    });
  });
  context.globalAlpha = 1;
  canvas.completionHitboxes = hitboxes;
  canvas.completionPointCount = labels.length;
}

function drawBarChart(canvas, emptyId, values, labels, color, maxValue, formatValue) {
  const empty = document.getElementById(emptyId);
  empty.classList.toggle('visible', !values.length);
  canvas.hidden = !values.length;
  if (!values.length) return;
  const { context, width, height } = prepareCanvas(canvas);
  const chartMaxValue = maxValue || Math.max(1, ...values);
  const plot = drawAxes(context, width, height, chartMaxValue, labels, formatValue);
  const slotWidth = plot.plotWidth / values.length;
  const barWidth = Math.min(48, slotWidth * 0.62);
  context.fillStyle = color;
  values.forEach((value, index) => {
    const barHeight = plot.plotHeight * value / chartMaxValue;
    const x = plot.left + slotWidth * index + (slotWidth - barWidth) / 2;
    const y = plot.top + plot.plotHeight - barHeight;
    context.fillRect(x, y, barWidth, barHeight);
  });
}

function setupCompletionHover(canvas, emptyId, labels, series, maxValue, formatValue) {
  canvas.completionHoverData = { emptyId, labels, series, maxValue, formatValue };
  if (!canvas.completionHoverAttached) {
    canvas.completionHoverAttached = true;
    canvas.addEventListener('mousemove', (event) => {
      if (canvas.hidden) return;
      const rect = canvas.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      let nearestIndex = null;
      let nearestDistance = 18;
      canvas.completionHitboxes.forEach((point) => {
        const distance = Math.hypot(point.x - x, point.y - y);
        if (distance < nearestDistance) {
          nearestDistance = distance;
          nearestIndex = point.seriesIndex;
        }
      });
      if (nearestIndex !== completionHoverIndex) {
        completionHoverIndex = nearestIndex;
        const data = canvas.completionHoverData;
        drawLineChart(canvas, data.emptyId, data.labels, data.series, data.maxValue, data.formatValue, completionHoverIndex);
      }
    });
    canvas.addEventListener('mouseleave', () => {
      if (completionHoverIndex !== null) {
        completionHoverIndex = null;
        const data = canvas.completionHoverData;
        drawLineChart(canvas, data.emptyId, data.labels, data.series, data.maxValue, data.formatValue, null);
      }
    });
  }
}

function renderDashboard() {
  const filteredRuns = getFilteredRuns();
  const runGroups = getRunGroups(filteredRuns);
  renderSummary(filteredRuns);
  renderRunTable(filteredRuns);
  renderMissionPerformance(filteredRuns);
  renderResultMatrix(filteredRuns);
  const attemptLabels = filteredRuns.map((run) => `#${run.attemptNumber}`);
  const totalScoreSeries = [{
    color: '#1f7a4d',
    values: filteredRuns.map((run) => run.score)
  }];
  const completionSeries = getRunSeries(filteredRuns, (rows) => (
    rows.length ? rows.filter((row) => row.result === true).length / rows.length * 100 : 0
  ));
  renderChartLegend('completionLegend', completionSeries);
  drawLineChart(
    document.getElementById('scoreTrendChart'),
    'scoreTrendEmpty',
    attemptLabels,
    totalScoreSeries,
    Math.max(10, ...filteredRuns.map((run) => run.score)),
    (value) => String(Math.round(value))
  );
  drawLineChart(
    document.getElementById('completionByAttemptChart'),
    'completionByAttemptEmpty',
    attemptLabels,
    completionSeries,
    100,
    (value) => `${Math.round(value)}%`,
    completionHoverIndex
  );
  setupCompletionHover(
    document.getElementById('completionByAttemptChart'),
    'completionByAttemptEmpty',
    attemptLabels,
    completionSeries,
    100,
    (value) => `${Math.round(value)}%`
  );
  const efficientAttempts = filteredRuns.filter((run) => run.scorePerSecond !== null);
  drawBarChart(
    document.getElementById('scorePerSecondByAttemptChart'),
    'scorePerSecondByAttemptEmpty',
    efficientAttempts.map((run) => run.scorePerSecond),
    efficientAttempts.map((run) => `#${run.attemptNumber}`),
    '#d4972a',
    undefined,
    (value) => value.toFixed(2)
  );
}

function loadDashboard() {
  try {
    runs = getRunsFromStorage();
    updateRunFilter();
    renderDashboard();
    setDashboardStatus(runs.length
      ? `Loaded ${runs.length} locally saved runs.`
      : 'No saved runs yet. Use Data Tools to import Missions and Results CSV files.');
  } catch (error) {
    setDashboardStatus(error.message, true);
  }
}

runFilter.addEventListener('change', renderDashboard);
window.addEventListener('resize', renderDashboard);
loadDashboard();
