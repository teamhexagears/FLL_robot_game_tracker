const apiUrlInput = document.getElementById('apiUrl');
const editKeyInput = document.getElementById('editKey');
const loadMissionsButton = document.getElementById('loadMissionsButton');
const saveMissionsButton = document.getElementById('saveMissionsButton');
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
  if (field === 'order') {
    input.step = '1';
  }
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
    saveMissionsButton.disabled = false;
    setCustomizeStatus(`Loaded ${missions.length} missions. Changes are local until you save them.`);
  } catch (error) {
    setCustomizeStatus(error.message || 'Unable to load missions. Check the URL and try again.', true);
  } finally {
    loadMissionsButton.disabled = false;
  }
}

async function saveMissions() {
  const inputs = [...missionRows.querySelectorAll('input')];
  if (inputs.some((input) => !input.reportValidity())) {
    return;
  }

  const apiUrl = apiUrlInput.value.trim();
  const editKey = editKeyInput.value;
  if (!editKey) {
    setCustomizeStatus('Enter the private mission edit key.', true);
    return;
  }

  saveMissionsButton.disabled = true;
  setCustomizeStatus('Saving changes...');

  try {
    const response = await fetch(apiUrl, {
      method: 'POST',
      mode: 'cors',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8'
      },
      body: JSON.stringify({
        action: 'updateMissions',
        missions,
        editKey
      })
    });
    const data = await response.json();
    if (!response.ok || !data.ok) {
      throw new Error(data.message || 'Unable to update missions.');
    }

    setCustomizeStatus(`Saved ${data.updated} missions to the Google Sheet.`);
  } catch (error) {
    setCustomizeStatus(error.message || 'Unable to save missions. Check the Apps Script URL.', true);
  } finally {
    saveMissionsButton.disabled = false;
  }
}

loadMissionsButton.addEventListener('click', loadMissions);
saveMissionsButton.addEventListener('click', saveMissions);
