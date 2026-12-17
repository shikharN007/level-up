# Level Up

A gamified training, food and routine tracker that you and your friends install on your phones and compete on.

- A questionnaire builds each person's plan: calories, protein, water, steps and sleep targets, workouts for their equipment and focus areas, a cardio program, meal ideas for their diet, a meal-prep plan and reminders. It takes ADHD, PCOS/PCOD, sex, injuries and other health answers into account.
- Every day is a set of quests that earn XP. You level up, build streaks and fight a weekly boss together as a crew.
- Crew features: invite code, weekly leaderboard, live feed, high-fives and a shared boss.
- **Privacy:** crew mates only see XP, level, streak and session counts. Weight, food logs and health answers stay private to each person. The database enforces this, not just the app.
- Works on Android and iPhone as an installable web app, and works offline.

Coaching, not medical advice.

---

## What you need

- A free **GitHub** account (hosting).
- A free **Supabase** account (database and sign-in). Free plan is plenty for a group of friends.
- About 20 minutes. Steps 1 to 5 are required. Step 6 (push notifications) is optional.

---

## 1. Create the database (Supabase)

1. Go to supabase.com → **New project**. Pick a name (e.g. `level-up`), set a database password, region **Mumbai (ap-south-1)**, and create it.
2. Open **SQL Editor** → **New query**. Paste everything from `supabase/schema.sql` and press **Run**. It should finish with "Success".
3. Open **Authentication → Sign In / Providers → Email**:
   - Keep **Email** enabled.
   - Turn **Confirm email** off so friends can sign in straight away. (If you keep it on, they must click a link in an email first, and the free plan only sends a few emails per hour.)
4. Open **Project Settings → API** (or **Data API**) and copy:
   - **Project URL**
   - **anon public** key

## 2. Add your keys

Open `config.js` and paste them in:

```js
window.LU_CONFIG = {
  supabaseUrl: 'https://YOUR-PROJECT.supabase.co',
  supabaseAnonKey: 'eyJ...your anon key...',
  vapidPublicKey: ''
};
```

The anon key is meant to be public. **Never** put the `service_role` key here.

## 3. Put it on GitHub Pages

1. On github.com → **New repository** → name it `level-up` → **Public** → Create.
2. Click **uploading an existing file**, then drag in **everything inside** the `levelup` folder (index.html, config.js, sw.js, manifest.webmanifest, and the css, js, icons, vendor, tools and supabase folders). Click **Commit changes**.
3. Go to **Settings → Pages**. Under **Build and deployment**, pick **Deploy from a branch**, branch **main**, folder **/ (root)**, then **Save**.
4. After a minute your app is live at `https://YOUR-USERNAME.github.io/level-up/`.
5. Back in Supabase → **Authentication → URL Configuration**, set **Site URL** to that address (needed for password-reset emails).

## 4. Start your crew

1. Open the link on your phone and **Create account**.
2. Answer the questionnaire (about 3 minutes), check your plan and tap **Start my plan**.
   - Already have the plan from chat? Go to **Me → My plan → Load the coach plan from chat**.
   - Moving data from the old tracker: in the old one, tap **Copy backup**, then here **Me → My plan → Import a backup** and paste.
3. Go to **Crew → Create crew**, then tap **Invite** and send the link to WhatsApp. Friends open it, create an account, do their own questionnaire, and join with the code.

## 5. Install on phones

**Android (Chrome):** open the link → tap **⋮** → **Install app** (or **Add to Home screen**). The app also shows an **Install** button on the Today tab.

**iPhone (Safari):** open the link in **Safari** → tap **Share** → **Add to Home Screen** → **Add**. Open it from the new icon. (iPhones can't install app files from outside the App Store; this is Apple's supported way for web apps.)

## 6. Optional: push notifications for reminders

Without this step, reminders still work two ways: the **Add all to my calendar (.ics)** button (works on iPhone and Android) and in-app alerts while the app is open. Push notifications reach the phone even when the app is closed. On iPhone they need iOS 16.4+ and the app installed to the Home Screen.

1. Open `https://YOUR-USERNAME.github.io/level-up/tools/vapid.html` and tap **Generate keys**.
2. Put the **public** key in `config.js` → `vapidPublicKey`, and upload the updated `config.js` to GitHub.
3. In Supabase → **Edge Functions** → **Deploy a new function** → **Via Editor**. Name it `send-reminders`, paste `supabase/functions/send-reminders/index.ts`, and deploy. In the function's settings, turn **Verify JWT** off (the function checks its own secret instead).
4. In **Edge Functions → Secrets** (or **Project Settings → Edge Functions**), add:
   - `VAPID_PUBLIC_KEY`: the public key
   - `VAPID_PRIVATE_KEY`: the private key
   - `VAPID_EMAIL`: your email
   - `CRON_SECRET`: any long random password you make up
5. In **Database → Extensions**, enable **pg_cron** and **pg_net**. Then in **SQL Editor**, run this with your project URL and your CRON_SECRET:

```sql
select cron.schedule('level-up-reminders', '*/5 * * * *', $$
  select net.http_post(
    url := 'https://YOUR-PROJECT.supabase.co/functions/v1/send-reminders',
    headers := jsonb_build_object('Content-Type','application/json','x-cron-secret','YOUR_CRON_SECRET'),
    body := '{}'::jsonb)
$$);
```

6. Each person opens **Me → Reminders → Turn on notifications** and allows them. Use **Send a test notification** to check.

Reminders arrive within about 5 minutes of their time.

## Updating the app

Edit files, upload them to GitHub again, and change `VERSION` in `sw.js` (for example `lu-v2`) so phones fetch the new version. Everyone's data stays in Supabase.

## Good to know

- **Free plan pause:** Supabase pauses free projects after about a week with no activity. Daily use keeps it awake. If it pauses, press **Restore** in the dashboard.
- **Backups:** Me → Account → **Copy backup** copies all your data as text.
- **Leaving a crew:** Crew → **Leave crew**. Your XP stays with you.
- **Offline mode:** without config.js keys (or by choosing "Use without an account"), the app works on one phone only, with no crew.

## Files

| Path | What it is |
| --- | --- |
| `index.html`, `css/`, `js/` | The app |
| `js/catalog.js` | 90+ exercises, foods, meal ideas, cardio programs |
| `js/planner.js` | Questionnaire and plan generator |
| `config.js` | Your Supabase settings |
| `sw.js`, `manifest.webmanifest`, `icons/` | Install, offline and notifications |
| `supabase/schema.sql` | Database tables and privacy rules |
| `supabase/functions/send-reminders/` | Push reminder sender |
| `tools/vapid.html` | Push key generator |
| `vendor/` | Supabase client library |
