const apiUrlInput = document.getElementById('apiUrl');
const loadMissionsButton = document.getElementById('loadMissionsButton');
const downloadCsvButton = document.getElementById('downloadCsvButton');
const customizeStatus = document.getElementById('customizeStatus');
const missionRows = document.getElementById('missionRows');
const apiUrlStorageKey = 'fllTrackerApiUrl';
let missions = [];

apiUrlInput.value = window.localStorage.getItem(apiUrlStorageKey) || '';

function setCustomizeStatus(message, isError = false) {
  customizeStatus.textContent = message;
  customizeStatus.classList.toggle('error', isError);
}

function createMissionInput(mission, field, value, type, min) {
  const input = document.createElement('input');
  input.type = type;
  input.name = field;
  input.value = value;
  input.setAttribute('aria-label', `${mission.missionId} ${field}`);
  if (min !== undefined) {
    input.min = String(min);
  }
  input.required = true;
  input.addEventListener('input', () => {
    mission[field] = type === 'number' ? input.value : input.value.trim();
  });
  return input;
}

function renderMissions() {
  missionRows.replaceChildren();

  missions.forEach((mission, index) => {
    const row = document.createElement('tr');
    const idCell = document.createElement('td');
    idCell.textContent = mission.missionId;
    row.appendChild(idCell);

    const fields = [
      ['runNumber', String(mission.runNumber ?? 'N/A'), 'text'],
      ['order', String(index + 1), 'number', 1],
      ['missionName', mission.missionName, 'text'],
      ['noPoints', String(mission.noPoints), 'number', 0],
      ['yesPoints', String(mission.yesPoints), 'number', 0]
    ];

    fields.forEach(([field, value, type, min]) => {
      const cell = document.createElement('td');
      cell.appendChild(createMissionInput(mission, field, value, type, min));
      row.appendChild(cell);
    });

    missionRows.appendChild(row);
  });
}

async function loadMissions() {
  const apiUrl = apiUrlInput.value.trim();
  if (!apiUrl) {
    setCustomizeStatus('Enter your Google Apps Script web app URL.', true);
    return;
  }

  loadMissionsButton.disabled = true;
  setCustomizeStatus('Loading missions...');

  try {
    const url = new URL(apiUrl);
    url.searchParams.set('action', 'missions');
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`The server returned HTTP ${response.status}.`);
    }

    const data = await response.json();
    if (!Array.isArray(data) || data.some((mission) => (
      !mission.missionId
      || !mission.missionName
      || !Number.isFinite(Number(mission.noPoints))
      || !Number.isFinite(Number(mission.yesPoints))
    ))) {
      throw new Error('The server returned an invalid mission list.');
    }

    missions = data.map((mission, index) => ({
      missionId: String(mission.missionId).trim(),
      runNumber: String(mission.runNumber ?? 'N/A').trim() || 'N/A',
      missionName: String(mission.missionName).trim(),
      noPoints: Number(mission.noPoints),
      yesPoints: Number(mission.yesPoints),
      order: index + 1
    }));

    if (!missions.length) {
      throw new Error('No missions were found. Check the Missions tab in your Google Sheet.');
    }

    window.localStorage.setItem(apiUrlStorageKey, apiUrl);
    renderMissions();
    downloadCsvButton.disabled = false;
    setCustomizeStatus(`Loaded ${missions.length} missions. Changes are local until you download and apply the CSV.`);
  } catch (error) {
    setCustomizeStatus(error.message || 'Unable to load missions. Check the URL and try again.', true);
  } finally {
    loadMissionsButton.disabled = false;
  }
}

function getRunSortValue(value) {
  const normalized = String(value).trim();
  if (!normalized || normalized.toUpperCase() === 'N/A') {
    return Number.POSITIVE_INFINITY;
  }

  const runNumber = Number(normalized);
  return Number.isFinite(runNumber) ? runNumber : Number.POSITIVE_INFINITY;
}

function csvCell(value) {
  const text = String(value);
  return `"${text.replace(/"/g, '""')}"`;
}

function downloadCsv() {
  const inputs = [...missionRows.querySelectorAll('input')];
  if (inputs.some((input) => !input.reportValidity())) {
    return;
  }

  const orderedMissions = missions
    .map((mission, index) => ({ mission, index }))
    .sort((first, second) => (
      getRunSortValue(first.mission.runNumber) - getRunSortValue(second.mission.runNumber)
      || Number(first.mission.order) - Number(second.mission.order)
      || first.index - second.index
    ));

  const rows = [
    ['Mission ID', 'Run number', 'Mission Name', 'No Points', 'Yes Points'],
    ...orderedMissions.map(({ mission }) => [
      mission.missionId,
      mission.runNumber.trim() || 'N/A',
      mission.missionName,
      mission.noPoints,
      mission.yesPoints
    ])
  ];
  const csv = rows.map((row) => row.map(csvCell).join(',')).join('\r\n');
  const downloadUrl = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = downloadUrl;
  link.download = 'missions-customized.csv';
  document.body.appendChild(link);
  link.click();
  window.setTimeout(() => {
    link.remove();
    URL.revokeObjectURL(downloadUrl);
  }, 0);
  setCustomizeStatus('CSV downloaded. Replace the Missions tab data rows in your Google Sheet to apply the changes.');
}

loadMissionsButton.addEventListener('click', loadMissions);
downloadCsvButton.addEventListener('click', downloadCsv);
