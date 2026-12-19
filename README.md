# MoneyWise — Pocket Money and Savings Tracker

A responsive, browser-based personal finance tracker designed for students. Record pocket money and expenses, understand spending patterns, and track a savings goal without creating an account.

## Features

- **F1 — Add an entry:** Record date, money in/out, category, amount and an optional note. Validates required fields, positive amounts and dates.
- **F2 — Saved history:** Transactions are stored in browser LocalStorage and shown newest first.
- **F3 — Edit and delete:** Update or remove any transaction; all dashboard information recalculates immediately.
- **F4 — Filter or search:** Search notes/categories and filter by category and date range.
- **F5 — Goal and dashboard:** Income, expenses, balance, category doughnut chart, savings goal and progress bar.
- **F6 — Smart alerts:** Calculates daily savings needed using the remaining amount and days until the goal date; shows the largest spending category's share.
- Responsive layout for laptop and phone.
- No login, account or backend required.

## Run locally

1. Download or clone this repository.
2. Open `index.html` in a modern browser.
3. Add transactions and a savings goal. Your information is saved in that browser on that device.

You can also deploy the folder to GitHub Pages, Netlify or Vercel as a static site.

## Data and privacy

The app uses browser `localStorage`. Data remains after refreshing or reopening the browser, but it is not synced between devices and may be cleared if browser site data is deleted. Use fictional/sample data for the competition. Do not enter sensitive personal information.

## Tools and libraries used

- HTML5
- CSS3
- Vanilla JavaScript (no framework)
- Browser LocalStorage API
- HTML Canvas 2D API for the category doughnut chart
- Google Fonts (DM Sans and Manrope; optional visual enhancement loaded from Google Fonts)

No AI API, external database, login system, or paid library is required. If you use an AI assistant or app builder to modify this project, list that tool too in your final competition submission.

## Screenshots

Add screenshots of your running app here before submitting, for example:

- `screenshots/dashboard.png`
- `screenshots/mobile.png`

## Competition submission checklist

- [ ] Test adding, editing and deleting transactions.
- [ ] Refresh the page and confirm entries remain.
- [ ] Test category, date and text filters.
- [ ] Test goal progress and both smart alerts.
- [ ] Test on a narrow phone screen.
- [ ] Add screenshots to this README.
- [ ] Publish the app and test the live link in a private/incognito window.
- [ ] Record a 2–3 minute demo video and submit all required links.
