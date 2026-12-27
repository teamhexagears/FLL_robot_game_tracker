# FLL Robot Game Tracker

A browser-only robot game tracker for recording mission answers, saving practice runs, customizing missions, and reviewing performance statistics.

The app uses browser local storage. It does not use Google Sheets, Apps Script, a server, or an account.

## Run the app

1. Clone or download this repository.
2. Open `index.html` in a browser.
3. Use **Customize Missions** to edit mission details.
4. Use the tracker to record a run, then select **Save Run Locally**.
5. Open **Dashboard** to review saved runs and statistics, or **Data Tools** to import/export data.

No build step or package installation is required.

## Publish with GitHub Pages

The app pages and assets are in the repository root. Push the changes to `main`, then in **Settings → Pages**, set **Source** to **GitHub Actions**. Do not select the old `frontend/` folder; it no longer exists.

When a change is pushed to `main`, the included workflow publishes the repository root. The public URL will be:

`https://teamhexagears.github.io/FLL_robot_game_tracker/`

## Browser storage

Mission configuration and run results are stored in the current browser's local storage.

- Data remains after closing the browser.
- Data is not shared between browsers or devices.
- Clearing browser site data removes saved tracker data.
- Export both CSV files from Data Tools before clearing browser data or changing devices.

## Customize missions

Open `customize.html`.

1. Drag rows by their handle or use the up/down arrow keys to change mission order.
2. Edit run number, mission name, no-points value, and yes-points value.
3. Select **Save Locally**.

Mission IDs cannot be changed. Saved runs keep the mission details that were active when each run was recorded.
Run numbers accept `N/A`, `Unscheduled`, or the legacy spelling `unscheshled` (case-insensitive); either word is stored as `N/A`.

The tracker updates these mission definitions and their existing saved result rows by ID:

| Mission | Run | No points | Yes points |
| --- | ---: | ---: | ---: |
| M1A — Drone is no longer touching the mat | 3 | 0 | 20 |
| M1B — The LiDAR map is completely flipped over, with the scan marker at least partly in the survey area | 3 | 0 | 10 |
| M12A — Cane is completely raised, touching the tree. | 5 | 0 | 20 |
| M12B — The support tie is around the post. | 7 | 0 | 10 |
| M12C — Seed is collected. | 7 | 0 | 0 |

When older browser data is opened, these definitions are updated while saved answers, scores, and timing are preserved. For these IDs, imports also use the mapped mission name instead of an `unknown mission` placeholder.

## Dashboard

Open `dashboard.html` to view:

- Recorded run count
- Average score
- Average run time
- Average score per second
- Mission success rate
- Score trend showing total score per attempt
- Mission completion with a separate color-coded line for each run across attempts (Unscheduled is black)
- Score-per-second bar chart by attempt
- Run averages table showing average score and time across attempts
- Mission performance table
- Run filtering
- A dedicated Results Sheet that mirrors the exported Results CSV
- An Attempt × Mission matrix with ✓, X, and — result symbols

The dashboard reads only the local tracker data stored in this browser.

## Data tools

Open `data.html` to import or export local tracker data:

- Import Missions and Results CSV files.
- Export separate `Missions.csv` and `Results.csv` files to back up or transfer data.

CSV imports replace the locally stored missions and runs after validation. Export the current CSV pair first if the existing local data should be retained.

## Move existing Google Sheets data

The app does not connect to Google Sheets. To migrate existing data:

1. Open the existing spreadsheet.
2. Export the `Missions` tab as `Missions.csv`.
3. Export the `Results` tab as `Results.csv`.
4. Open `data.html`.
5. Select both CSV files and choose **Import CSV Files**.

The CSV headers must match the original tracker column names. Column order can differ:

Missions:

- `Mission ID`
- `Run number`
- `Mission Name`
- `No Points`
- `Yes Points`

Results:

- `Attempt Number`
- `Run Number`
- `Mission ID`
- `Mission Name`
- `Result`
- `Score`
- `Elapsed Time (seconds)`
- `Since Previous Mission (seconds)`

Run-number fields accept `N/A`, `Unscheduled`, and `unscheshled`, regardless of capitalization. The two word forms are normalized to `N/A`.

CSV import replaces the locally stored missions and runs after validation. Export the current CSV pair first if the existing local data should be retained.

If a Results CSV row has a blank attempt number but contains mission data, the importer carries forward the preceding attempt number. Rows with no mission ID or mission name are ignored.

## Transfer data between browsers

Use **Data Tools** to export both CSV files from one browser, then import those files in the other browser. CSV import replaces the destination browser's local data after validation.

## Troubleshooting

### Saved data is missing

- Confirm that the same browser profile and site origin are being used.
- Check that browser storage is enabled.
- Import the last exported CSV pair if you have one. Cleared local data cannot be recovered if you did not export it.

### CSV import fails

- Confirm that both the Missions and Results CSV files are selected.
- Confirm that each file uses the headers listed above.
- Confirm that mission IDs are unique.
- Confirm that result values are `TRUE` or `FALSE`.
- Confirm that run numbers are numeric or `N/A`.

### A saved run has missing timing data

Missions assigned to `N/A` do not require timing values. Other missions require valid elapsed-time values. Start the timer before recording mission answers.

### Dashboard values look incorrect

- Confirm the correct run filter is selected.
- Check the saved run table for the source attempts.
- Import a known-good CSV pair if local data was changed unexpectedly. Import replaces the current local data.
