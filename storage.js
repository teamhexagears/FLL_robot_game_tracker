(function (global) {
  'use strict';

  const STORAGE_KEY = 'fllRobotGameTrackerData';
  const STORAGE_VERSION = 2;

  const DEFAULT_MISSIONS = [
    { missionId: 'M0', missionName: 'Does all your attachments fit in the launch area?', runNumber: 'N/A', noPoints: 0, yesPoints: 20 },
    { missionId: 'M1A', missionName: 'Drone is no longer touching the mat', runNumber: '3', noPoints: 0, yesPoints: 20 },
    { missionId: 'M1B', missionName: 'The LiDAR map is completely flipped over, with the scan marker at least partly in the survey area', runNumber: '3', noPoints: 0, yesPoints: 10 },
    { missionId: 'M2A', missionName: 'First seed down?', runNumber: '2', noPoints: 0, yesPoints: 10 },
    { missionId: 'M2B', missionName: 'Second seed down?', runNumber: '2', noPoints: 0, yesPoints: 10 },
    { missionId: 'M2C', missionName: 'Third seed down?', runNumber: '2', noPoints: 0, yesPoints: 10 },
    { missionId: 'M3A', missionName: 'Is flag down?', runNumber: '3', noPoints: 0, yesPoints: 20 },
    { missionId: 'M3B', missionName: 'Is rock back to its original position?', runNumber: '3', noPoints: 0, yesPoints: 10 },
    { missionId: 'M5A', missionName: 'Is root halfway up?', runNumber: '2', noPoints: 0, yesPoints: 20 },
    { missionId: 'M5B', missionName: 'Is root fully up?', runNumber: '2', noPoints: 0, yesPoints: 10 },
    { missionId: 'M6A', missionName: 'Is first leaf still standing?', runNumber: '5', noPoints: 0, yesPoints: 10 },
    { missionId: 'M6B', missionName: 'Is second leaf still standing?', runNumber: '5', noPoints: 0, yesPoints: 10 },
    { missionId: 'M6C', missionName: 'Is third leaf still standing?', runNumber: '5', noPoints: 0, yesPoints: 10 },
    { missionId: 'M6D', missionName: 'Is last leaf still standing?', runNumber: '5', noPoints: 0, yesPoints: 10 },
    { missionId: 'M7A', missionName: 'Is mycelium up?', runNumber: '5', noPoints: 0, yesPoints: 20 },
    { missionId: 'M7B', missionName: 'Is mycelium connected with the other team roots?', runNumber: '5', noPoints: 0, yesPoints: 10 },
    { missionId: 'M8', missionName: 'Vine is down?', runNumber: '1', noPoints: 0, yesPoints: 30 },
    { missionId: 'M9A', missionName: 'Platform is raised?', runNumber: '1', noPoints: 0, yesPoints: 10 },
    { missionId: 'M9B', missionName: 'Camera tap is down?', runNumber: '1', noPoints: 0, yesPoints: 10 },
    { missionId: 'M9C', missionName: 'Seed is down?', runNumber: '1', noPoints: 0, yesPoints: 10 },
    { missionId: 'M10A', missionName: 'Is snail untouched?', runNumber: 'N/A', noPoints: 0, yesPoints: 10 },
    { missionId: 'M10B', missionName: 'Is spider untouched?', runNumber: 'N/A', noPoints: 0, yesPoints: 10 },
    { missionId: 'M11A', missionName: 'Root cover is down?', runNumber: '4', noPoints: 0, yesPoints: 20 },
    { missionId: 'M11B', missionName: 'Catch the seed?', runNumber: '4', noPoints: 0, yesPoints: 0 },
    { missionId: 'M12A', missionName: 'Cane is completely raised, touching the tree.', runNumber: '5', noPoints: 0, yesPoints: 20 },
    { missionId: 'M12B', missionName: 'The support tie is around the post.', runNumber: '7', noPoints: 0, yesPoints: 10 },
    { missionId: 'M12C', missionName: 'Seed is collected.', runNumber: '7', noPoints: 0, yesPoints: 0 },
    { missionId: 'M13', missionName: 'Is keystone species in the platform and trees up?', runNumber: '5', noPoints: 0, yesPoints: 30 },
    { missionId: 'M14A', missionName: 'Is first seed in box?', runNumber: '6', noPoints: 0, yesPoints: 5 },
    { missionId: 'M14B', missionName: 'Is second seed in box?', runNumber: '6', noPoints: 0, yesPoints: 5 },
    { missionId: 'M14C', missionName: 'Is third seed in box?', runNumber: '6', noPoints: 0, yesPoints: 5 },
    { missionId: 'M14D', missionName: 'Is fourth seed in box?', runNumber: '6', noPoints: 0, yesPoints: 5 },
    { missionId: 'M14E', missionName: 'Is first seed touching the ground?', runNumber: '6', noPoints: 0, yesPoints: 5 },
    { missionId: 'M14F', missionName: 'Is second seed touching the ground?', runNumber: '6', noPoints: 0, yesPoints: 5 },
    { missionId: 'M14G', missionName: 'Is third seed touching the ground?', runNumber: '6', noPoints: 0, yesPoints: 5 },
    { missionId: 'M14H', missionName: 'Is fourth seed touching the ground?', runNumber: '6', noPoints: 0, yesPoints: 5 },
    { missionId: 'M15A', missionName: 'Is garden skylight in?', runNumber: '4', noPoints: 0, yesPoints: 10 },
    { missionId: 'M15B', missionName: 'Is compost hatch down?', runNumber: '4', noPoints: 0, yesPoints: 20 },
    { missionId: 'M15C', missionName: 'Is nesting canopy up?', runNumber: '4', noPoints: 0, yesPoints: 10 },
    { missionId: 'PT1', missionName: 'Is there at least one precision token?', runNumber: 'N/A', noPoints: 0, yesPoints: 10 },
    { missionId: 'PT2', missionName: 'Are there at least two precision tokens?', runNumber: 'N/A', noPoints: 0, yesPoints: 5 },
    { missionId: 'PT3', missionName: 'Are there at least three precision tokens?', runNumber: 'N/A', noPoints: 0, yesPoints: 10 },
    { missionId: 'PT4', missionName: 'Are there at least four precision tokens?', runNumber: 'N/A', noPoints: 0, yesPoints: 10 },
    { missionId: 'PT5', missionName: 'Are there at least five precision tokens?', runNumber: 'N/A', noPoints: 0, yesPoints: 15 }
  ].map((mission) => ({ ...mission }));
  const MIGRATED_MISSION_IDS = new Set(['M1A', 'M1B', 'M12A', 'M12B', 'M12C']);
  const MISSION_CATALOG = new Map(DEFAULT_MISSIONS
    .filter((mission) => MIGRATED_MISSION_IDS.has(mission.missionId))
    .map((mission) => [mission.missionId, mission]));

  function createEmptyData() {
    return {
      version: STORAGE_VERSION,
      missions: DEFAULT_MISSIONS.map((mission) => ({ ...mission })),
      runs: []
    };
  }

  function normalizeRunNumber(value) {
    const normalized = String(value ?? '').trim();
    const keyword = normalized.toLowerCase();
    if (!normalized || keyword === 'n/a' || keyword === 'unscheduled' || keyword === 'unscheshled') return 'N/A';
    if (!/^\d+$/.test(normalized)) {
      throw new Error(`Invalid run number "${normalized}".`);
    }
    return normalized;
  }

  function normalizeMission(mission) {
    const missionId = String(mission && mission.missionId || '').trim().toUpperCase();
    const missionName = String(mission && mission.missionName || '').trim();
    const noPoints = Number(mission && mission.noPoints);
    const yesPoints = Number(mission && mission.yesPoints);
    if (!missionId || !missionName || !Number.isFinite(noPoints) || noPoints < 0 || !Number.isFinite(yesPoints) || yesPoints < 0) {
      throw new Error(`Invalid mission data for "${missionId || 'unknown mission'}".`);
    }

    return {
      missionId,
      missionName,
      runNumber: normalizeRunNumber(mission.runNumber),
      noPoints,
      yesPoints
    };
  }

  function validateMissions(missions) {
    if (!Array.isArray(missions) || !missions.length) {
      throw new Error('Mission data must contain at least one mission.');
    }
    const normalized = missions.map(normalizeMission);
    const missionIds = normalized.map((mission) => mission.missionId);
    if (new Set(missionIds).size !== missionIds.length) {
      throw new Error('Mission IDs must be unique.');
    }
    return normalized;
  }

  function normalizeResultRow(row) {
    const missionId = String(row && row.missionId || '').trim().toUpperCase();
    const missionName = String(row && row.missionName || '').trim();
    if (!row || typeof row.result !== 'boolean') {
      throw new Error(`Invalid result value for "${missionId || 'unknown mission'}".`);
    }
    const result = row.result;
    const score = Number(row && row.score);
    const elapsedSeconds = toNullableNumber(row && row.elapsedSeconds);
    const sincePreviousSeconds = toNullableNumber(row && row.sincePreviousSeconds);
    if (!missionId || !missionName || !Number.isFinite(score) || score < 0) {
      throw new Error(`Invalid result data for "${missionId || 'unknown mission'}".`);
    }
    return {
      missionId,
      missionName,
      runNumber: normalizeRunNumber(row.runNumber),
      result,
      score,
      elapsedSeconds,
      sincePreviousSeconds
    };
  }

  function normalizeRun(run, index) {
    if (!run || !Array.isArray(run.rows) || !run.rows.length) {
      throw new Error(`Run ${index + 1} has no mission results.`);
    }
    const rows = run.rows.map(normalizeResultRow);
    const attemptNumber = Number(run.attemptNumber);
    if (!Number.isInteger(attemptNumber) || attemptNumber < 1) {
      throw new Error(`Run ${index + 1} has an invalid attempt number.`);
    }
    return {
      id: String(run.id || `run-${attemptNumber}-${index + 1}`),
      attemptNumber,
      savedAt: String(run.savedAt || ''),
      rows
    };
  }

  function normalizeData(data) {
    if (!data || typeof data !== 'object') {
      throw new Error('The data file is invalid.');
    }
    const missions = validateMissions(data.missions);
    const runs = Array.isArray(data.runs) ? data.runs.map(normalizeRun) : [];
    const attemptNumbers = runs.map((run) => run.attemptNumber);
    const runIds = runs.map((run) => run.id);
    if (new Set(attemptNumbers).size !== attemptNumbers.length) {
      throw new Error('Attempt numbers must be unique.');
    }
    if (new Set(runIds).size !== runIds.length) {
      throw new Error('Run IDs must be unique.');
    }
    return {
      version: STORAGE_VERSION,
      missions,
      runs
    };
  }

  function applyMissionCatalog(data) {
    const missionIds = new Set(data.missions.map((mission) => mission.missionId));
    const missions = data.missions.map((mission) => {
      const catalogMission = MISSION_CATALOG.get(mission.missionId);
      return catalogMission ? { ...mission, ...catalogMission } : mission;
    });
    const additions = DEFAULT_MISSIONS
      .filter((mission) => MIGRATED_MISSION_IDS.has(mission.missionId) && !missionIds.has(mission.missionId))
      .map((mission) => ({ ...mission }));
    return {
      ...data,
      version: STORAGE_VERSION,
      missions: [...missions, ...additions],
      runs: applyMissionCatalogToRuns(data.runs)
    };
  }

  function applyMissionCatalogToRuns(runs) {
    return runs.map((run) => ({
      ...run,
      rows: run.rows.map((row) => {
        const catalogMission = MISSION_CATALOG.get(row.missionId);
        return catalogMission
          ? {
            ...row,
            missionName: catalogMission.missionName,
            runNumber: catalogMission.runNumber
          }
          : row;
      })
    }));
  }

  function toNullableNumber(value) {
    if (value === '' || value === null || value === undefined || String(value).toUpperCase() === 'N/A') {
      return null;
    }
    const number = Number(value);
    return Number.isFinite(number) && number >= 0 ? number : null;
  }

  function readData() {
    const rawData = global.localStorage.getItem(STORAGE_KEY);
    if (!rawData) {
      const data = createEmptyData();
      writeData(data);
      return data;
    }
    let parsed;
    let data;
    try {
      parsed = JSON.parse(rawData);
      data = normalizeData(parsed);
    } catch (error) {
      throw new Error(`Saved tracker data could not be read: ${error.message}`);
    }
    if (Number(parsed.version || 0) < STORAGE_VERSION) {
      return writeData(applyMissionCatalog(data));
    }
    return data;
  }

  function writeData(data) {
    const normalized = normalizeData(data);
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
    } catch (error) {
      throw new Error(`Tracker data could not be saved locally: ${error.message}`);
    }
    return normalized;
  }

  function getMissions() {
    return readData().missions.map((mission) => ({ ...mission }));
  }

  function saveMissions(missions) {
    const data = readData();
    data.missions = validateMissions(missions);
    writeData(data);
  }

  function getRuns() {
    return readData().runs.map((run) => ({
      ...run,
      rows: run.rows.map((row) => ({ ...row }))
    }));
  }

  function addRun(rows) {
    const data = readData();
    const nextAttempt = data.runs.length
      ? Math.max(...data.runs.map((run) => run.attemptNumber)) + 1
      : 1;
    const run = normalizeRun({
      id: `run-${Date.now()}-${nextAttempt}`,
      attemptNumber: nextAttempt,
      savedAt: new Date().toISOString(),
      rows
    }, data.runs.length);
    data.runs.push(run);
    writeData(data);
    return run;
  }

  function parseCsv(text) {
    const rows = [];
    let row = [];
    let value = '';
    let quoted = false;
    for (let index = 0; index < text.length; index += 1) {
      const character = text[index];
      if (character === '"') {
        if (quoted && text[index + 1] === '"') {
          value += '"';
          index += 1;
        } else {
          quoted = !quoted;
        }
      } else if (character === ',' && !quoted) {
        row.push(value);
        value = '';
      } else if ((character === '\n' || character === '\r') && !quoted) {
        if (character === '\r' && text[index + 1] === '\n') index += 1;
        row.push(value);
        if (row.some((cell) => cell !== '')) rows.push(row);
        row = [];
        value = '';
      } else {
        value += character;
      }
    }
    if (quoted) throw new Error('The CSV file has an unclosed quoted value.');
    row.push(value);
    if (row.some((cell) => cell !== '')) rows.push(row);
    return rows;
  }

  function csvRowsToObjects(text, expectedHeaders) {
    const rows = parseCsv(text.replace(/^\uFEFF/, ''));
    if (!rows.length) throw new Error('The CSV file is empty.');
    const headers = rows[0].map((header) => header.trim());
    const normalizedHeaders = headers.map(normalizeHeader);
    const headerIndexes = expectedHeaders.map((header) => {
      const normalizedHeader = normalizeHeader(header);
      const index = normalizedHeaders.indexOf(normalizedHeader);
      if (index === -1 && normalizedHeader === 'runnumber') {
        return normalizedHeaders.indexOf('runnumber');
      }
      return index;
    });
    if (headerIndexes.some((index) => index === -1)) {
      throw new Error(`CSV headers must be: ${expectedHeaders.join(', ')}.`);
    }
    return rows.slice(1).map((cells) => Object.fromEntries(
      expectedHeaders.map((header, index) => [header, cells[headerIndexes[index]] ?? ''])
    ));
  }

  function normalizeHeader(header) {
    return String(header || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
  }

  function importMissionsCsv(text) {
    const objects = csvRowsToObjects(text, ['Mission ID', 'Run number', 'Mission Name', 'No Points', 'Yes Points']);
    const missions = validateMissions(objects.map((row) => ({
      missionId: row['Mission ID'],
      runNumber: row['Run number'],
      missionName: row['Mission Name'],
      noPoints: row['No Points'],
      yesPoints: row['Yes Points']
    })));
    const missionIds = new Set(missions.map((mission) => mission.missionId));
    const correctedMissions = missions.map((mission) => {
      const catalogMission = MISSION_CATALOG.get(mission.missionId);
      return catalogMission && mission.missionName.toLowerCase() === 'unknown mission'
        ? { ...mission, ...catalogMission }
        : mission;
    });
    const additions = DEFAULT_MISSIONS
      .filter((mission) => MIGRATED_MISSION_IDS.has(mission.missionId) && !missionIds.has(mission.missionId))
      .map((mission) => ({ ...mission }));
    return [...correctedMissions, ...additions];
  }

  function importResultsCsv(text) {
    const objects = csvRowsToObjects(text, [
      'Attempt Number',
      'Run Number',
      'Mission ID',
      'Mission Name',
      'Result',
      'Score',
      'Elapsed Time (seconds)',
      'Since Previous Mission (seconds)'
    ]);
    const runsByAttempt = new Map();
    let previousAttemptNumber = null;
    objects.forEach((row) => {
      const attemptText = String(row['Attempt Number'] || '').trim();
      const missionId = String(row['Mission ID'] || '').trim();
      const missionName = String(row['Mission Name'] || '').trim();
      if (!missionId && !missionName) return;

      const attemptNumber = attemptText
        ? Number(attemptText)
        : previousAttemptNumber;
      if (!Number.isInteger(attemptNumber) || attemptNumber < 1) {
        throw new Error(`Invalid attempt number "${attemptText}".`);
      }
      previousAttemptNumber = attemptNumber;
      if (!runsByAttempt.has(attemptNumber)) runsByAttempt.set(attemptNumber, []);
      const resultValue = String(row.Result || '').trim().toUpperCase();
      if (!['TRUE', 'FALSE'].includes(resultValue)) {
        throw new Error(`Invalid result for attempt ${attemptNumber}, mission ${row['Mission ID']}.`);
      }
      runsByAttempt.get(attemptNumber).push(normalizeResultRow({
        missionId: row['Mission ID'],
        missionName: row['Mission Name'],
        runNumber: row['Run Number'],
        result: resultValue === 'TRUE',
        score: row.Score,
        elapsedSeconds: row['Elapsed Time (seconds)'],
        sincePreviousSeconds: row['Since Previous Mission (seconds)']
      }));
    });

    const runs = [...runsByAttempt.entries()]
      .sort(([first], [second]) => first - second)
      .map(([attemptNumber, rows]) => normalizeRun({
        id: `imported-${attemptNumber}`,
        attemptNumber,
        savedAt: '',
        rows
      }, attemptNumber - 1));
    return runs.map((run) => ({
      ...run,
      rows: run.rows.map((row) => {
        const catalogMission = MISSION_CATALOG.get(row.missionId);
        return catalogMission && row.missionName.toLowerCase() === 'unknown mission'
          ? {
            ...row,
            missionName: catalogMission.missionName,
            runNumber: catalogMission.runNumber
          }
          : row;
      })
    }));
  }

  function importCsvFiles(missionsText, resultsText) {
    const data = readData();
    data.missions = importMissionsCsv(missionsText);
    data.runs = importResultsCsv(resultsText);
    writeData(data);
    return data;
  }

  function serializeCsv(rows) {
    return `${rows.map((row) => row.map(escapeCsvValue).join(',')).join('\r\n')}\r\n`;
  }

  function escapeCsvValue(value) {
    const text = value === null || value === undefined ? '' : String(value);
    return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  }

  function exportMissionsCsv() {
    const missions = readData().missions;
    return serializeCsv([
      ['Mission ID', 'Run number', 'Mission Name', 'No Points', 'Yes Points'],
      ...missions.map((mission) => [
        mission.missionId,
        mission.runNumber,
        mission.missionName,
        mission.noPoints,
        mission.yesPoints
      ])
    ]);
  }

  function exportResultsCsv() {
    const runs = readData().runs;
    return serializeCsv([
      [
        'Attempt Number',
        'Run Number',
        'Mission ID',
        'Mission Name',
        'Result',
        'Score',
        'Elapsed Time (seconds)',
        'Since Previous Mission (seconds)'
      ],
      ...runs.flatMap((run) => run.rows.map((row) => [
        run.attemptNumber,
        row.runNumber,
        row.missionId,
        row.missionName,
        row.result ? 'TRUE' : 'FALSE',
        row.score,
        row.elapsedSeconds,
        row.sincePreviousSeconds
      ]))
    ]);
  }

  function downloadText(text, filename, type) {
    const url = global.URL.createObjectURL(new Blob([text], { type }));
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    global.setTimeout(() => {
      link.remove();
      global.URL.revokeObjectURL(url);
    }, 0);
  }

  global.FLLStorage = {
    STORAGE_KEY,
    STORAGE_VERSION,
    getMissions,
    saveMissions,
    getRuns,
    addRun,
    importCsvFiles,
    exportMissionsCsv,
    exportResultsCsv,
    downloadText
  };
})(window);
