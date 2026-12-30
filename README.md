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

The app uses static HTML, CSS, and JavaScript files in the repository root. It does not need a build step or server.

### One-time setup

GitHub is the website that stores the project code and can publish it as a public website. You only need to do these steps once.

1. Open GitHub.com and sign in. If you do not have an account, create one first.
2. Open this repository:
   `https://github.com/teamhexagears/FLL_robot_game_tracker`
   - The repository is the folder containing the app files.
   - A GitHub account with permission to change this repository is required for Settings changes.
3. Make sure the branch near the top left says `main`.
   - A branch is a saved version of the project.
   - `main` is the version GitHub will publish.
4. The Pages workflow file is already included at:
   `.github/workflows/pages.yml`
   - You normally do not need to edit this file.
5. At the top of the repository page, click **Settings**.
   - If Settings is not visible, sign in to the owner/admin account or ask the repository owner to complete this setup.
   - GitHub does not show Settings to every account.
6. On the Settings page, look at the left sidebar.
7. Click **Pages**. It may be grouped under **Code and automation**.
8. Find **Build and deployment**.
9. Next to **Source**, select **GitHub Actions** from the menu.
10. You do not need to select a branch or folder; the included workflow publishes the repository root.
11. If GitHub shows **Save**, click it.
12. Leave the Settings tab open. GitHub may need a few seconds to save the setting.

### Deploy the app

After the Pages source is set:

1. Open the repository's **Actions** tab at the top of the repository page.
   - Actions shows tasks GitHub runs automatically.
2. In the left sidebar, click **Deploy FLL tracker to GitHub Pages**.
3. If a run is already listed, click the most recent run and check whether it has a green check mark.
4. If no run starts, or if you want to start it manually:
   - Click **Run workflow**.
   - In the **Branch** menu, select `main`.
   - Click **Run workflow** again.
5. Refresh the Actions page until the run finishes.
   - Green check mark: the deployment worked.
   - Red X: open the run and read the failed step.
   - Yellow dot: GitHub is still working.
6. Open **Settings → Pages** again.
7. Wait for GitHub to show the site URL under the Pages heading.

The public URL should be:

`https://teamhexagears.github.io/FLL_robot_game_tracker/`

### Troubleshooting Pages

- **I cannot see Settings:** Sign in to the owner/admin account. GitHub only shows Settings to accounts with permission to change the repository.
- **GitHub Actions is not in the Source menu:** Refresh the page and confirm you are in **Settings → Pages**, not another Settings section. If it is still missing, the account may not have permission.
- **The page says 404:** Wait several minutes after a successful deployment, confirm Pages **Source** is **GitHub Actions**, and open the public URL exactly as shown above.
- **The workflow fails during Configure Pages:** Repeat the one-time setup and make sure an owner/admin account selected GitHub Actions in Pages.
- **The workflow does not appear:** Confirm `.github/workflows/pages.yml` exists on `main`, then open **Actions**. You may need to refresh the page.
- **The site opens but styles or scripts are missing:** Wait for deployment to finish, refresh the browser, and confirm the GitHub Pages URL includes `/FLL_robot_game_tracker/` with the same capitalization.
- **Local `file:///...` links:** Those links point to files on one computer and will not work on another device. Use the GitHub Pages URL for shared access.
- **I need to update the public site:** Push or merge the updated code into `main`. The workflow should publish the new version automatically.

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
