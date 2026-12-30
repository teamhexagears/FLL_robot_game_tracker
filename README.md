# FLL Robot Game Tracker

A browser-only FLL robot game tracker with mission tracking, saved runs, mission customization, a performance dashboard, and CSV data tools.

![Tracker screenshot](screenshots/app_interface.png)

## Setup for users

1. Open the repository page on GitHub.
2. Select the green **Code** button.
3. Select **Download ZIP**.
4. Open the downloaded ZIP file.
5. Select **Extract All**, then choose a folder where you want to keep the app.
6. Open the extracted folder. It will usually be named `FLL_robot_game_tracker-main`.
7. Confirm that these files are in that folder:
   - `index.html`
   - `storage.js`
   - `app.js`
   - `styles.css`
   - `dashboard.html`
   - `results.html`
   - `data.html`
   - `customize.html`
8. Double-click `index.html`.
9. If Chrome shows `ERR_FILE_NOT_FOUND`, close the stale tab and reopen the file by double-clicking `index.html` inside the extracted folder again.
10. If the page opens but shows no mission cards, press `Ctrl + Shift + R` to refresh without old cached files.

You do not need to install a program or run a build step.

Do not open `index.html` from inside the ZIP file. Extract the ZIP first, then open the extracted copy.

If your browser cannot open the downloaded copy, open the terminal in the extracted folder and run:

```powershell
Start-Process .\index.html
```

## Run the app

1. Select mission results and use the timer as needed.
2. Select **Save Run Locally** to save the current attempt.
3. Use the links at the top of the page (dashboard, tracker, results sheet, data tools, customize missions) to open the other app pages.

## Tracker

Open `index.html`.

- Complete the mission checklist for the current run.
- Use the timer to record elapsed mission time.
- Review the current score and completed mission count.
- Select **Save Run Locally** when the attempt is finished.
- Select **Reset Run** to clear the current attempt before saving.
![Tracker screenshot](screenshots/app_interface.png)

## Customize Missions

Open `customize.html`.

- Drag mission rows or use the row config button <img src="screenshots/config_button.png" alt="Config Button screenshot" width="50%"/> to reorder missions.
- Edit each mission's run number, mission name, no-points value, and yes-points value.
- Select **Save Locally** to apply the changes.
- Use `N/A` for missions that do not have a scheduled run.

![Customize Missions screenshot](screenshots/customize_missions.png)

Mission IDs cannot be changed after you imported the file. Saved attempts keep the mission details that were active when they were recorded.

## Dashboard

Open `dashboard.html`.

- Use the **Run** filter to view all attempts or one run number.
- Review the score, timing, score-per-second, completion, and mission-performance charts.
![Dashboard overview screenshot](screenshots/dashboard1.png)

- Hover over Completion by Attempt legend entries to highlight that run's line.
![Completion hover screenshot](screenshots/dashboard2.png)

- Review the Run Averages table and Mission Performance table.
![Performance tables screenshot](screenshots/dashboard3.png)

- Scroll to **Attempt Results Matrix** to see ✓, X, and — for each mission in each attempt.
![Attempt Results Matrix screenshot](screenshots/dashboard4.png)

## Results Sheet

Open `results.html`.

- View every saved result row with the same fields used in the Results CSV export.
- Newest attempts appear at the top.
- Select **Download Results CSV** to export the displayed result dataset.
![Results Sheet screenshot](screenshots/results_sheet.png)

## Import/Export Tools

Open `data.html`.

- Select both `Missions.csv` and `Results.csv` to import saved data.
- Importing replaces the missions and runs currently stored in this browser.
- Select **Export Missions CSV** or **Export Results CSV** to download a CSV backup.
- Export both files before clearing browser data or switching devices.
![Data Tools screenshot](screenshots/data_tools.png)

## Data

- Data is saved in the current browser cookie.
- Data is not shared between browsers or devices, so you have to export and import it.
