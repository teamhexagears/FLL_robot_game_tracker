# FLL Robot Game Tracker

A browser-only FLL robot game tracker with mission tracking, saved runs, mission customization, a performance dashboard, and CSV data tools.

![Tracker screenshot](screenshots/app_interface.png)

## Setup for users

1. Download the repository:
   - Open the repository page on GitHub.
   - Select **Code**.
   - Select **Download ZIP**.
2. Extract the downloaded ZIP file.
3. Open the extracted folder.
4. Double-click `index.html`.
5. The tracker should open in your browser.

You do not need to install a program or run a build step.

## Run the app

1. Select mission results and use the timer as needed.
2. Select **Save Run Locally** to save the current attempt.
3. Use the links at the top of the page to open the other app pages.

## Tracker

Open `index.html`.

- Complete mission answers for the current run.
- Use the timer to record elapsed mission time.
- Review the current score and completed mission count.
- Select **Save Run Locally** when the attempt is finished.
- Select **Reset Run** to clear the current attempt before saving.
![Tracker screenshot](screenshots/app_interface.png)

## Customize Missions

Open `customize.html`.

- Drag mission rows or use the row handle's arrow keys to reorder missions.
- Edit each mission's run number, mission name, no-points value, and yes-points value.
- Select **Save Locally** to apply the changes.
- Use `N/A` for missions that do not have a scheduled run.

![Customize Missions screenshot](screenshots/customize_missions.png)

Mission IDs cannot be changed. Saved attempts keep the mission details that were active when they were recorded.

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

## Data Tools

Open `data.html`.

- Select both `Missions.csv` and `Results.csv` to import saved data.
- Importing replaces the missions and runs currently stored in this browser.
- Select **Export Missions CSV** or **Export Results CSV** to download a CSV backup.
- Export both files before clearing browser data or switching devices.
![Data Tools screenshot](screenshots/data_tools.png)

## Data

- Data is saved in the current browser.
- Data is not shared between browsers or devices.
