# CineMax — Cinema Management SPA

A Single Page Application (SPA) for managing cinema shows and ticket reservations, built with Vanilla JavaScript and Vite.

## Description

CineMax is a web platform that allows users to browse available shows and make reservations, while administrators can manage the full catalog of shows and all reservations. The app features role-based access control, session persistence, and a clean responsive UI with dark mode support.

## Technologies Used

| Technology | Purpose |
|---|---|
| Vite 6 | Build tool and dev server |
| Vanilla JavaScript (ES Modules) | Core language |
| TailwindCSS 4 | Utility-first styling |
| CSS Custom Properties | Theming and dark mode |
| json-server | Simulated REST API |
| localStorage | Session persistence |
| History API | SPA routing without page reload |

## Installation

Make sure you have **Node.js 18+** installed.

```bash
# Clone or unzip the project, then:
cd cinemax-spa

# Install all dependencies (Vite, Tailwind, json-server)
npm install
```

## Running the Project

You need **two terminals** running simultaneously:

**Terminal 1 — Backend (json-server):**
```bash
npm run backend
# Starts the REST API at http://localhost:3001
```

**Terminal 2 — Frontend (Vite):**
```bash
npm run dev
# Starts the dev server at http://localhost:5173
```

Open `http://localhost:5173` in your browser.

## Running json-server

```bash
npm run backend
```

This watches `db.json` and exposes the following endpoints:
- `GET/POST /users`
- `GET/POST/PUT/PATCH/DELETE /shows`
- `GET/POST/PUT/PATCH/DELETE /reservations`

## Test Users

| Role | Email | Password |
|---|---|---|
| Admin | admin@cinemax.com | Admin123 |
| User | carlos@cinemax.com | User123 |
| User | laura@cinemax.com | User123 |

## Project Structure

```
cinemax-spa/
├── index.html              # Entry HTML
├── vite.config.js          # Vite config with path aliases
├── package.json            # Dependencies and scripts
├── db.json                 # json-server database
└── src/
    ├── main.js             # App entry point
    ├── style.css           # Global styles + CSS variables
    ├── utils.js            # Session helpers, dark mode, toast
    ├── api/
    │   └── http.js         # Generic HTTP client (fetch wrapper)
    ├── router/
    │   └── router.js       # SPA router with auth guards
    ├── services/
    │   ├── auth.service.js       # Login / logout
    │   ├── show.service.js       # Shows CRUD
    │   └── reservation.service.js # Reservations CRUD + business rules
    ├── components/
    │   ├── Sidebar.js       # Navigation sidebar
    │   ├── ShowCard.js      # Single show card
    │   └── ReservationCard.js # Single reservation card
    └── views/
        ├── loginView.js        # Login page
        ├── homeView.js         # Dashboard
        ├── showsView.js        # Shows catalog + admin CRUD
        ├── reservationsView.js # Reservations list + actions
        └── notFoundView.js     # 404 page
```

## Role Permissions

### Admin
- View all reservations
- Create, edit, delete shows
- Confirm or cancel any reservation
- View occupancy stats on dashboard

### User
- Browse available shows
- Create reservations (subject to seat availability)
- View only their own reservations
- Edit or cancel their own active reservations
- Cannot access admin modules or other users' reservations

## Technical Decisions

- **History API over hash routing**: cleaner URLs and better UX; `popstate` handles back/forward navigation.
- **Auth guards in the router**: every protected route checks `isAuthenticated()` before rendering; unauthenticated users are redirected to `/login` automatically.
- **Session stored without password**: only `id`, `name`, `email`, and `role` are saved in `localStorage` — never the raw password.
- **Seat count updated on create/cancel**: `updateAvailableSeats()` in `show.service.js` is called atomically after every reservation or cancellation to prevent overselling.
- **CSS Custom Properties for theming**: dark mode is implemented via a `.dark` class on `<html>`, toggling a complete set of CSS variables with no JavaScript re-renders.
- **Event delegation**: click handlers are attached to parent containers rather than individual elements, avoiding stale listeners after DOM re-renders.
- **Modular architecture**: each layer (api → services → controllers → views) has a single responsibility, making the code easy to trace and extend.
