const state = {
  missions: [],
  results: {},
  missionTimings: {}
};

const missionList = document.getElementById('missionList');
const currentScoreEl = document.getElementById('currentScore');
const completedCountEl = document.getElementById('completedCount');
const missionCountEl = document.getElementById('missionCount');
const saveStatusEl = document.getElementById('saveStatus');
const saveRunButton = document.getElementById('saveRunButton');
const timerDisplayEl = document.getElementById('timerDisplay');
const timerStateEl = document.getElementById('timerState');
const startTimerButton = document.getElementById('startTimerButton');
const pauseTimerButton = document.getElementById('pauseTimerButton');
const resetTimerButton = document.getElementById('resetTimerButton');
const timerDuration = 2 * 60 * 1000 + 30 * 1000;
let timerRemaining = timerDuration;
let timerDeadline = 0;
let timerInterval = null;
let saveInProgress = false;
let lastMissionClickElapsedMs = null;

function getMissionScore(mission, result) {
  return result === true ? Number(mission.yesPoints || 0) : Number(mission.noPoints || 0);
}

function getCurrentRunScore() {
  return state.missions.reduce((total, mission) => (
    total + getMissionScore(mission, state.results[mission.missionId])
  ), 0);
}

function getCompletedMissionCount() {
  return state.missions.filter((mission) => (
    Object.prototype.hasOwnProperty.call(state.results, mission.missionId)
  )).length;
}

function updateTotals() {
  currentScoreEl.textContent = getCurrentRunScore();
  completedCountEl.textContent = `${getCompletedMissionCount()} / ${state.missions.length}`;
  missionCountEl.textContent = state.missions.length;
}

function setStatus(message, isError = false) {
  saveStatusEl.textContent = message;
  saveStatusEl.style.background = isError ? 'rgba(212, 71, 71, 0.1)' : 'var(--primary-soft)';
  saveStatusEl.style.color = isError ? 'var(--danger)' : 'var(--primary-dark)';
}

function renderTimer() {
  const overtime = timerRemaining < 0;
  const totalSeconds = Math.ceil(Math.abs(timerRemaining) / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  timerDisplayEl.textContent = overtime
    ? `-${minutes}:${String(seconds).padStart(2, '0')}`
    : `${minutes}:${String(seconds).padStart(2, '0')}`;
  timerDisplayEl.classList.toggle('timer-low', timerRemaining <= 30 * 1000);
  startTimerButton.disabled = timerInterval !== null;
  pauseTimerButton.disabled = timerInterval === null;
}

function updateTimer() {
  if (timerInterval === null) return;
  timerRemaining = timerDeadline - Date.now();
  if (timerRemaining <= 0) timerStateEl.textContent = 'Time is up';
  renderTimer();
}

function getTimerElapsedMs() {
  const remainingMs = timerInterval === null ? timerRemaining : timerDeadline - Date.now();
  return Math.max(0, Math.round(timerDuration - remainingMs));
}

function startTimer() {
  if (timerInterval !== null) return;
  timerDeadline = Date.now() + timerRemaining;
  timerStateEl.textContent = timerRemaining < 0 ? 'Overtime' : 'Running';
  timerInterval = window.setInterval(updateTimer, 250);
  renderTimer();
}

function pauseTimer() {
  if (timerInterval === null) return;
  timerRemaining = timerDeadline - Date.now();
  window.clearInterval(timerInterval);
  timerInterval = null;
  timerStateEl.textContent = 'Paused';
  renderTimer();
}

function resetTimer() {
  window.clearInterval(timerInterval);
  timerInterval = null;
  timerRemaining = timerDuration;
  state.missionTimings = {};
  lastMissionClickElapsedMs = null;
  timerStateEl.textContent = 'Ready';
  renderTimer();
}

function createMissionCard(mission) {
  const card = document.createElement('article');
  card.className = 'mission-card';
  const selectedResult = state.results[mission.missionId];
  const statusText = selectedResult === true ? 'Yes' : selectedResult === false ? 'No' : 'Pending';
  const statusClass = selectedResult === true ? 'yes' : selectedResult === false ? 'no' : '';

  const top = document.createElement('div');
  top.className = 'mission-top';
  const id = document.createElement('span');
  id.className = 'mission-id';
  id.textContent = mission.missionId;
  const name = document.createElement('span');
  name.className = 'mission-name';
  name.textContent = mission.missionName;
  top.append(id, name);

  const scoreStrip = document.createElement('div');
  scoreStrip.className = 'score-strip';
  const noPoints = document.createElement('span');
  noPoints.textContent = `No: ${mission.noPoints}`;
  const yesPoints = document.createElement('span');
  yesPoints.textContent = `Yes: ${mission.yesPoints}`;
  scoreStrip.append(noPoints, yesPoints);

  const status = document.createElement('div');
  status.className = `status-badge ${statusClass}`;
  status.textContent = statusText;

  const answerRow = document.createElement('div');
  answerRow.className = 'answer-row';
  [false, true].forEach((value) => {
    const button = document.createElement('button');
    button.className = `answer-button ${value ? 'yes' : 'no'} ${selectedResult === value ? 'selected' : 'inactive'}`;
    button.type = 'button';
    button.dataset.missionId = mission.missionId;
    button.dataset.answer = String(value);
    button.textContent = value ? 'Yes' : 'No';
    answerRow.appendChild(button);
  });

  card.append(top, scoreStrip, status, answerRow);
  return card;
}

function renderMissions() {
  missionList.replaceChildren();
  const missionsByRun = new Map();
  state.missions.forEach((mission) => {
    const runNumber = String(mission.runNumber || 'N/A').trim().toUpperCase() === 'N/A'
      ? 'N/A'
      : String(mission.runNumber);
    if (!missionsByRun.has(runNumber)) missionsByRun.set(runNumber, []);
    missionsByRun.get(runNumber).push(mission);
  });

  const runGroups = [...missionsByRun.entries()].sort(([firstRun], [secondRun]) => {
    if (firstRun === 'N/A') return 1;
    if (secondRun === 'N/A') return -1;
    return Number(firstRun) - Number(secondRun);
  });

  runGroups.forEach(([runNumber, missions]) => {
    const runRow = document.createElement('section');
    runRow.className = 'run-row';
    runRow.setAttribute('aria-label', `Run ${runNumber} missions`);
    const heading = document.createElement('h3');
    heading.className = 'run-heading';
    heading.textContent = runNumber === 'N/A' ? 'N/A' : `Run ${runNumber}`;
    const runMissionList = document.createElement('div');
    runMissionList.className = 'run-missions';
    missions.forEach((mission) => runMissionList.appendChild(createMissionCard(mission)));
    runRow.append(heading, runMissionList);
    missionList.appendChild(runRow);
  });
  updateTotals();
}

function registerMissionHandlers() {
  document.addEventListener('click', (event) => {
    const button = event.target.closest('.answer-button');
    if (!button) return;
    if (timerInterval === null) {
      window.alert('Start the timer before recording a mission answer.');
      return;
    }

    const missionId = button.dataset.missionId;
    const mission = state.missions.find((item) => item.missionId === missionId);
    const value = button.dataset.answer === 'true';
    const elapsedMs = getTimerElapsedMs();
    const sincePreviousMs = lastMissionClickElapsedMs === null
      ? elapsedMs
      : Math.max(0, elapsedMs - lastMissionClickElapsedMs);
    state.results[missionId] = value;
    state.missionTimings[missionId] = String(mission.runNumber).toUpperCase() === 'N/A'
      ? { elapsedMs: 'N/A', sincePreviousMs: 'N/A' }
      : { elapsedMs, sincePreviousMs };
    lastMissionClickElapsedMs = elapsedMs;
    renderMissions();
  });
}

function resetRun() {
  state.results = {};
  state.missionTimings = {};
  lastMissionClickElapsedMs = null;
  renderMissions();
  setStatus('Run reset');
}

function loadMissions() {
  try {
    state.missions = FLLStorage.getMissions();
    renderMissions();
    setStatus('Local mission data ready');
  } catch (error) {
    setStatus(error.message, true);
  }
}

function saveRun() {
  if (saveInProgress) return;
  saveInProgress = true;
  saveRunButton.disabled = true;
  saveRunButton.textContent = 'Saving...';

  const selectedMissions = state.missions.filter((mission) => (
    Object.prototype.hasOwnProperty.call(state.results, mission.missionId)
  ));
  if (!selectedMissions.length) {
    setStatus('Select at least one mission before saving.', true);
    saveInProgress = false;
    saveRunButton.disabled = false;
    saveRunButton.textContent = 'Save Run Locally';
    return;
  }

  try {
    const rows = selectedMissions.map((mission) => {
      const result = state.results[mission.missionId];
      const timing = state.missionTimings[mission.missionId] || { elapsedMs: 0, sincePreviousMs: 0 };
      return {
        missionId: mission.missionId,
        missionName: mission.missionName,
        runNumber: mission.runNumber,
        result,
        score: getMissionScore(mission, result),
        elapsedSeconds: timing.elapsedMs === 'N/A'
          ? null
          : Number((timing.elapsedMs / 1000).toFixed(3)),
        sincePreviousSeconds: timing.sincePreviousMs === 'N/A'
          ? null
          : Number((timing.sincePreviousMs / 1000).toFixed(3))
      };
    });
    const run = FLLStorage.addRun(rows);
    const completionUrl = new URL('save-complete.html', window.location.href);
    completionUrl.searchParams.set('saved', String(rows.length));
    completionUrl.searchParams.set('attempt', String(run.attemptNumber));
    completionUrl.searchParams.set('runs', [...new Set(rows.map((row) => row.runNumber))].join(', '));
    window.location.assign(completionUrl);
  } catch (error) {
    setStatus(error.message, true);
    saveInProgress = false;
    saveRunButton.disabled = false;
    saveRunButton.textContent = 'Save Run Locally';
  }
}

document.getElementById('resetRunButton').addEventListener('click', () => {
  if (window.confirm('Are you sure you want to reset this run? Your mission answers will be cleared.')) {
    resetRun();
  }
});
saveRunButton.addEventListener('click', saveRun);
startTimerButton.addEventListener('click', startTimer);
pauseTimerButton.addEventListener('click', pauseTimer);
resetTimerButton.addEventListener('click', resetTimer);

registerMissionHandlers();
renderTimer();
loadMissions();
