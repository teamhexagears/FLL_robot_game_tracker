# FLL Robot Game Tracker

The FLL Bioglow Results Tracker helps teams record mission results and scores during a robot game run. It includes a 2:30 mission timer and saves run results to a Google Sheet. With the results, we can do statistics on our performance
<img src="screenshots/app_interface.png" alt="App interface">

## Table of Contents
* [Initial Setup](#initial-setup)
* [Customize the app for your team](#how-to-customize-the-app-for-your-team)
* [Future Roadmap](#future-roadmap)


# Initial Setup
At this moment, some of the steps are manual.
Follow these steps to set up and run the app.

## 1. Fork and clone the repository

1. Go to the [repository fork page](https://github.com/teamhexagears/FLL_robot_game_tracker/fork).
2. Clone your fork to your computer.
  - If you don't know how to use Github, you can download the ZIP file directly(see [screenshot](screenshots/download_repo.png))
## 2. Import the database into Google Sheets

1. Login to your google account and open [Google Sheets](https://docs.google.com/spreadsheets/u/0/).
2. Create a new **Blank Spreadsheet**.
3. Select **File > Import > Upload**.
4. Choose `backend\FLL Robot Game Tracker Database.xlsx` from your cloned repository.

## 3. Add the Apps Script files

1. In your spreadsheet, select **Extensions > Apps Script**.
2. In the Apps Script window, create two files as "Scripts", if they do not already exist (see [screenshot](screenshots/add_file.png)):
   - `Code.gs`
   - `webapp.gs`
3. Find `Code.gs` and `webapp.gs` in the [backend](backend/) directory, then copy their contents into the matching Apps Script files.
4. Press **Ctrl+S** on each file to save.

## 4. Set up the tracker

1. In Apps Script, open `Code.gs` and select `setupTrackerSheet` (see [screenshot](screenshots/setup_tracker.png)).
2. Click **Run**. 
3. If prompted to authorize access, click **Review permissions**, then **Advanced** (see [screenshot](screenshots/trust_app.png)), then click **Go to untitled project (unsafe)** (see [screenshot](screenshots/trust_app2.png)).
4. Scroll down and press **Continue**

## 5. Configure mission editing

1. In Apps Script, open **Project Settings**.
2. Scroll to **Script Properties** and add:
   - **Property:** `MISSION_EDIT_KEY`
   - **Value:** a private password that only the person managing missions should know
3. Click **Save script properties**.

Keep this key private. It is required before the customization page can change the `Missions` tab.

## 6. Deploy the web app

1. In Google Apps Script, click **Deploy > New deployment** (see [screenshot](screenshots/deploy.png)).
2. Select **Web app** (see [screenshot](screenshots/new_deployment.png)).
3. Under **Who has access** dropdown menu, click **Anyone**.
4. Click **Deploy**.
5. Copy the web app URL and store it somewhere for later use.

## 7. Configure the frontend

1. Duplicate `frontend/app.js.template` and rename it to `frontend/app.js`.
Confirm the file extension change if your computer prompts you for it.
2. Open `frontend/app.js` in a text editor.
3. Paste the copied URL on line 83. It should look like this:

   ```js
   const appConfig = {
     apiUrl: 'https://script.google.com/macros/s/xxxx/exec'
   }
   ```
4. Save the file

> [!CAUTION]
> Do not commit or publicly share your `apiUrl`. The `frontend/app.js` file is listed in `.gitignore` so the URL is not committed. Mission edits still require the private `MISSION_EDIT_KEY`.

## 8. Run the app

Open `frontend/index.html` in your browser.

If you are not sure how to do that, you can try
- Locating your file from your Folder, then drag and drop it to your web browser
- or go to **File** > **Open** on your web browser, and navigate to `frontend/index.html`

## 9. ENJOY!!!!!!!!!!!!!!!


# How to customize the app for your team

## Customize missions

The Google Sheet is the source of truth for mission details. The `Results` tab is maintained by the tracker; customize the `Missions` tab using `frontend/customize.html`.

1. Open `frontend/customize.html` and enter the Apps Script web app URL configured in `frontend/app.js`.
2. Make sure that URL belongs to an Apps Script project attached to the same spreadsheet you are editing. To find the right project, open that spreadsheet and choose **Extensions > Apps Script**. A deployment for a different spreadsheet will return its mission list instead.
3. Enter that private key on `frontend/customize.html`, then click **Load Missions**. Edit run numbers, mission order, names, or points, then click **Save to Google Sheet**.
4. Reload `frontend/index.html` to see the updated missions.

The order field sets the order within each run. Missions assigned to `N/A` appear after numbered runs. The editor updates existing mission rows directly and does not change mission IDs or the `Results` tab.

Changing only spreadsheet data does not require redeploying Apps Script. After changing `backend/webapp.gs`, create a **New version** in the existing deployment and update `frontend/app.js` with the deployment URL if it changes. `frontend/app.js` is ignored by Git because it contains your project-specific URL. Keep `MISSION_EDIT_KEY` private; it is not stored in the repository or in the browser after the page closes.

## Make changes to Google App Scripts
It's possible that you want to do a bugfix or add more features in Google App Script
Make sure following actions have been done
1. Redeploy the Google Apps Script project as described in [Step 6](#6-deploy-the-web-app).
2. Update `frontend/app.js` following the instructions in [Step 7](#7-configure-the-frontend).

# Debugging

## The customization page shows old missions

1. Confirm that `frontend/app.js` contains the deployment URL for the Apps Script project attached to the spreadsheet you edited.
2. Open that spreadsheet and choose **Extensions > Apps Script** to verify that you are using the correct project.
3. If you changed `backend/webapp.gs`, open **Deploy > Manage deployments**, edit the deployment, choose **New version**, and deploy again.
4. Reload `frontend/customize.html` and click **Load Missions** again.

## The page says the edit key is invalid

1. Open the Apps Script project and choose **Project Settings > Script Properties**.
2. Confirm that `MISSION_EDIT_KEY` exists and contains the same private value entered on the customization page.
3. If you changed the property, reload the customization page and enter the updated value.
4. If you changed `backend/webapp.gs`, redeploy it before trying again.

## Saving changes fails

1. Confirm the deployment URL belongs to the spreadsheet containing the `Missions` tab.
2. Confirm that the `Missions` tab has these headers in this order:
   - `Mission ID`
   - `Run number`
   - `Mission Name`
   - `No Points`
   - `Yes Points`
3. Confirm that the mission IDs shown in the editor still exist in the sheet and that no mission ID appears twice.
4. Check **Apps Script > Executions** for the error message, then fix the indicated sheet or input value.

## The tracker still shows old values

1. Reload `frontend/index.html` with **Ctrl+F5**.
2. Confirm the top status says **Connected to Google Sheet**.
3. Check that the edited values appear in the spreadsheet's `Missions` tab.
4. If the status says **Using local fallback missions**, check the Apps Script URL and browser console for a failed request.



# Future Roadmap 
Feel free to contribute by submitting pull-requests!

## Simplify Initial Setup phase

### Goals
- Reduce manual steps during initial setup phase

## Statistical Page

Provide a page that analyzes saved robot-game runs by mission, run number, attempt, score, completion time, and success rate.

### Goals

- Let teams identify reliable missions, unreliable missions, slow missions, and trends across practice attempts.
- Use the existing `Results` sheet as the source of truth.

### Metrics

| Metric | Definition |
|---|---|
| Mission success rate | Successful results divided by recorded results for that mission |
| Average mission score | Mean of the mission scores for one mission across recorded attempts |
| Run success rate | Successful results divided by recorded results for each run |
| Average time per run | Mean measured interval between each run |
| Average run score | Average score of each run |
| Score per second each run | Score per second can show us which run has most value |
