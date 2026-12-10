# Setting up sync and the head coach dashboard

Coaches can use the planner without this: everything is saved on their own phone.
Set this up once so every coach's sessions also go to one Google Sheet, and the head coach
can track sessions on the **Dashboard** page of the app (and in the Sheet itself).

It takes about 5 minutes and is free. Use the Khelum Google account that should own the data.

## 1. Create the Sheet and paste the script

1. Go to Google Sheets and create a new blank spreadsheet. Name it **Khelum sessions**.
2. In the menu choose **Extensions → Apps Script**.
3. Delete everything in the `Code.gs` editor, then paste the whole contents of
   [`server/Code.gs`](Code.gs) from this repository. Press **Save** (the disk icon).

## 2. Create the tabs and the two codes

1. In the toolbar's function list choose **setup**, then press **Run**.
2. Google asks for permission: choose your account, then **Advanced → Go to project (unsafe) → Allow**.
   (This warning appears for every private script. It only lets the script use this one spreadsheet.)
3. Open **Execution log** at the bottom. It shows two codes:
   - **Team code**: give this to every coach.
   - **Head coach code**: keep it private; it lets you see every coach's sessions.

   If you lose them, run **showCodes** the same way.

## 3. Publish it as a web app

1. Press **Deploy → New deployment**.
2. Click the gear next to "Select type" and choose **Web app**.
3. Set **Execute as: Me** and **Who has access: Anyone**. Press **Deploy**.
4. Copy the **Web app URL** (it ends in `/exec`). This is the **sync link**.

"Anyone" means anyone with the link can reach the script, but it accepts nothing without the team code.

## 4. Connect the phones

- **Each coach:** in the app, open **Profile**, paste the sync link and the team code, press **Save and sync now**.
- **Head coach:** set your role to **Head coach** on the Profile page, then add the sync link, team code and
  head coach code. The **Dashboard** then has **Refresh team data**, showing every coach's sessions:
  done vs due, sessions not marked, attendance, topics and themes covered, by day, week, month or any dates.

The Sheet has three tabs (Coaches, Groups, Sessions) with one row per record, so it can also be
filtered, charted or shared like any spreadsheet. Don't edit the `json` column by hand.

## Changing the script later

After editing `Code.gs`, press **Deploy → Manage deployments → Edit (pencil) → Version: New version → Deploy**.
The sync link stays the same.

## Sign-in later

For the pilot there is no sign-in: a coach is identified by the coach code on their profile, and the team
code keeps strangers out. Every record already carries the coach's ID, so adding Google sign-in later will
not need the data to be moved.
