const loadMissionsButton = document.getElementById('loadMissionsButton');
const saveMissionsButton = document.getElementById('saveMissionsButton');
const customizeStatus = document.getElementById('customizeStatus');
const missionRows = document.getElementById('missionRows');
let missions = [];
let draggedMissionId = null;

function setCustomizeStatus(message, isError = false) {
  customizeStatus.textContent = message;
  customizeStatus.classList.toggle('error', isError);
}

function syncMissionOrder() {
  const rows = [...missionRows.querySelectorAll('tr[data-mission-id]')];
  const missionById = new Map(missions.map((mission) => [mission.missionId, mission]));
  missions = rows.map((row) => missionById.get(row.dataset.missionId));
}

function moveMission(row, direction) {
  const rows = [...missionRows.querySelectorAll('tr[data-mission-id]')];
  const targetIndex = rows.indexOf(row) + direction;
  if (targetIndex < 0 || targetIndex >= rows.length) return;
  const targetRow = rows[targetIndex];
  if (direction < 0) targetRow.before(row);
  else targetRow.after(row);
  syncMissionOrder();
  row.querySelector('.drag-handle').focus();
}

function registerDragHandlers(row) {
  row.addEventListener('dragstart', (event) => {
    if (!event.target.closest('.drag-handle')) {
      event.preventDefault();
      return;
    }
    draggedMissionId = row.dataset.missionId;
    row.classList.add('dragging');
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', draggedMissionId);
  });

  row.addEventListener('dragover', (event) => {
    if (!draggedMissionId || draggedMissionId === row.dataset.missionId) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    row.classList.add('drag-over');
  });

  row.addEventListener('dragleave', () => {
    row.classList.remove('drag-over');
  });

  row.addEventListener('drop', (event) => {
    event.preventDefault();
    row.classList.remove('drag-over');
    if (!draggedMissionId || draggedMissionId === row.dataset.missionId) return;
    const draggedRow = missionRows.querySelector(`[data-mission-id="${draggedMissionId}"]`);
    const rows = [...missionRows.querySelectorAll('tr[data-mission-id]')];
    if (rows.indexOf(draggedRow) < rows.indexOf(row)) row.after(draggedRow);
    else row.before(draggedRow);
    syncMissionOrder();
  });

  row.addEventListener('dragend', () => {
    row.classList.remove('dragging');
    missionRows.querySelectorAll('.drag-over').forEach((item) => item.classList.remove('drag-over'));
    draggedMissionId = null;
  });

  row.querySelector('.drag-handle').addEventListener('keydown', (event) => {
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      moveMission(row, -1);
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      moveMission(row, 1);
    }
  });
}

function createMissionInput(mission, field, value, type, min) {
  const input = document.createElement('input');
  input.type = type;
  input.name = field;
  input.value = value;
  input.setAttribute('aria-label', `${mission.missionId} ${field}`);
  input.required = true;
  if (min !== undefined) input.min = String(min);
  if (field === 'runNumber') {
    input.pattern = '(N/A|[0-9]+|[Uu][Nn][Ss][Cc][Hh][Ee][Dd][Uu][Ll][Ee][Dd]|[Uu][Nn][Ss][Cc][Hh][Ee][Ss][Hh][Ll][Ee][Dd])';
    input.title = 'Enter a run number, N/A, Unscheduled, or unscheshled.';
  }
  input.addEventListener('input', () => {
    mission[field] = type === 'number' ? input.value : input.value.trim();
  });
  return input;
}

function renderMissions() {
  missionRows.replaceChildren();
  missions.forEach((mission) => {
    const row = document.createElement('tr');
    row.dataset.missionId = mission.missionId;

    const handleCell = document.createElement('td');
    const dragHandle = document.createElement('button');
    dragHandle.type = 'button';
    dragHandle.className = 'drag-handle';
    dragHandle.textContent = '...';
    dragHandle.draggable = true;
    dragHandle.setAttribute('aria-label', `Reorder ${mission.missionId}. Use arrow keys or drag.`);
    handleCell.appendChild(dragHandle);
    row.appendChild(handleCell);

    const idCell = document.createElement('td');
    idCell.textContent = mission.missionId;
    row.appendChild(idCell);

    [
      ['runNumber', String(mission.runNumber ?? 'N/A'), 'text'],
      ['missionName', mission.missionName, 'text'],
      ['noPoints', String(mission.noPoints), 'number', 0],
      ['yesPoints', String(mission.yesPoints), 'number', 0]
    ].forEach(([field, value, type, min]) => {
      const cell = document.createElement('td');
      cell.appendChild(createMissionInput(mission, field, value, type, min));
      row.appendChild(cell);
    });

    missionRows.appendChild(row);
    registerDragHandlers(row);
  });
}

function loadMissions() {
  try {
    missions = FLLStorage.getMissions();
    renderMissions();
    saveMissionsButton.disabled = false;
    setCustomizeStatus(`Loaded ${missions.length} locally stored missions.`);
  } catch (error) {
    setCustomizeStatus(error.message, true);
  }
}

function saveMissions() {
  const inputs = [...missionRows.querySelectorAll('input')];
  if (inputs.some((input) => !input.reportValidity())) return;
  try {
    FLLStorage.saveMissions(missions);
    setCustomizeStatus(`Saved ${missions.length} missions in this browser.`);
  } catch (error) {
    setCustomizeStatus(error.message, true);
  }
}

loadMissionsButton.addEventListener('click', loadMissions);
saveMissionsButton.addEventListener('click', saveMissions);
loadMissions();
