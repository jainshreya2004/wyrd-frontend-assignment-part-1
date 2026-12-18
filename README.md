# All work — Redesign (Part 1)

This is my redesign of the **All work** screen from the starter repo, built with **React + Vite** and **lucide-react** icons.

In the starter screen, all 50 jobs sat in one flat table with the same visual weight, so late and blocked jobs blended in with the rest. This version puts urgent work, waiting reviews, and team load right at the top.

## The 3 questions someone asks at 10 am

1. **What is late or blocked right now?**
   Answered immediately by the **Overdue** (`10`) and **Blocked** (`4`) summary cards (with share of active work) and the first two groups in the list. Overdue rows are sorted oldest due date first with a red left edge and labels like `4d late`.

2. **What is due today or waiting on a client?**
   Answered by the **Due today** (`5`) and **Waiting on client** (`8`) cards right next to them. Every card is also a clickable filter, and the subtext calls out how many are already late or high priority. The **All 50 jobs** stacked bar underneath shows the full split at a glance.

3. **Who owns each job, and who has too much on their plate?**
   Instead of showing only initials (`SD`, `MK`, `RM`), I loaded the team data from `people-and-clients.json` and added a **Team load** strip with each person's name, role, active job count, late badge, and a small load bar. Sana (`12` active, `2 late`) and Mihir (`11` active, `4 late`) stand out right away, and clicking any card filters to their jobs.

## What I removed, grouped, and moved (and why)

### Removed
- **Dead sidebar links** (`Shoots`, `Post`, `Deliveries`, `Admin`, `Hiring`): they did not go anywhere or filter this screen. I replaced them with real views (`All work`, `Needs attention`, `Overdue`, `Blocked`, `Due today`, `Client review`, `Completed`) and turned the client list into working filters with overdue badges.
- **Tiny starter typography**: the original page used `13px` body text and `10px` uppercase labels. I switched to **Plus Jakarta Sans** at larger, clearer sizes (`15px` body, `15px` job titles, `34px` page heading, `36px` KPI numbers) and **JetBrains Mono** for job IDs only.

### Grouped
- **Grouped jobs by urgency** in the default **List** view:
  1. `Overdue` (10)
  2. `Blocked` (3 upcoming — the 1 blocked job that is also overdue sits at the top of `Overdue` so it is not duplicated, while the top `Blocked` card still counts all 4)
  3. `Due today` (5)
  4. `Next 7 days` (12)
  5. `Later` (11)
  6. `Done` (9 — collapsed by default so finished tasks do not bury active work, still one click away)
- **Merged 5 narrow columns** (`ID`, `Title`, `Client`, `Brand`, `Type`) into one clean **Job** column: title on top, `ID · Client / Brand · Type` right below. Nothing is dropped and rows are much faster to scan.

### Moved
- **Full owner details and related brand jobs** into a right-side slide-over drawer when you click a row. It also lets you copy the job ID, jump to that client or owner, or update the job's status live in-session (with a **Reset changes** button in the header to go back to the original JSON).
- **Layout switch (`List` / `Board`), dataset switch (`Normal` / `Empty` / `5× Load`), and theme toggle** into the top bar so they stay easy to reach on both laptop and phone.

## Views & data states

- **List view:** urgency-grouped rows (default) or a flat list when sorted by due date, priority, or client.
- **Board view:** five columns (`Overdue`, `Blocked`, `Due today`, `Client review`, `Upcoming`) for quick visual triage.
- **Normal (50):** reads the real `data/work-items.json` and `data/people-and-clients.json` files directly.
- **Empty (0):** shows a clean empty state with a button to reload the normal dataset (separate from the "No jobs match your filters" state when a search returns nothing).
- **5× Load (250):** generates 250 unique jobs (`WRD-101` to `WRD-350`) from the real 50 items by shifting due dates and rotating owners. Shows a high-load banner, collapses `Later` and `Done`, and caps open groups at 12 rows with a `Show more` button.

The original JSON files in `data/` are untouched and imported directly by the app.

## Features

- Live search (`/` shortcut to focus) across ID, title, client, brand, type, status, priority, and owner name.
- Synced client filter (sidebar and dropdown), status filter, priority filter, removable filter chips, and sort options.
- Light and dark themes using CSS variables, following system preference first and saved in `localStorage`.
- Status badges pair icons with colour so status is not conveyed by colour alone.
- Responsive layout: sidebar becomes a slide-out menu on phones, summary cards collapse to 2×2, team cards adapt cleanly (7 → 4 → 3 → 2 columns), and job rows stack into cards on small screens.

## How to run it

Requires Node.js 18+:

```bash
npm install
npm run dev
```

To build for production:

```bash
npm run build
npm run preview
```

## Project structure

- `index.html` — entry page, fonts, and early theme script
- `vite.config.js` — Vite config with relative `base: "./"` for easy hosting anywhere
- `src/App.jsx` — app state, data loading, filtering, and main layout
- `src/utils.js` — date math, grouping, sorting, counts, and 5× dataset helper
- `src/styles.css` — light/dark theme variables, modern layout, animations, and responsive rules
- `src/components/` — `Sidebar`, `TopBar`, `SummaryCards`, `TeamLoad`, `FilterBar`, `JobList`, `JobBoard`, `JobDrawer`, and `EmptyState`
- `data/` — untouched starter JSON files

## Note on AI tools

I used an AI coding assistant to help build this React + Vite app, shape the modern visual design (KPI bars, status pulse bar, team load cards, and Board view), double-check layout across laptop and phone widths, and clean up the README wording. I kept the components small and plain so everything is easy to follow, and verified the build, counts, filters, empty state, and 5× load state against the real JSON data.
