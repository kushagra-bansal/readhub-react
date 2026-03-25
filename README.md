# Readhub — Frontend

React SPA for Readhub, a content aggregator that displays articles from Hacker News, Dev.to, and Reddit in a unified, filterable feed.

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 19 |
| State Management | Redux Toolkit |
| Build Tool | Vite 8 |
| HTTP Client | Axios |

## Rendering Model

Client-side rendering (CSR), single-page application. Vite builds the app into a static `index.html` + JS bundle — there is no server that renders HTML. The browser downloads the bundle, React boots, and then fetches data from the backend via Axios.

- No SSR framework (no Next.js, Remix, etc.)
- One HTML file; all navigation is in-browser via React state
- First meaningful paint depends on JS download + API response time
- No SEO implications (a feed reader has no need for it)

## Setup & Installation

### Prerequisites

- Node.js (v18+)
- Readhub backend running (see [readhub-nodeapi](https://github.com/))

### Install & Configure

```bash
npm install
cp .env.example .env
# Set VITE_BACKEND_BASE_URL if your backend runs on a different URL
```

### Run

```bash
npm run dev       # Dev server on http://localhost:5173
npm run build     # Production build
npm run preview   # Preview production build
```

## Environment Variables

| Variable | Description | Default |
|---|---|---|
| `VITE_BACKEND_BASE_URL` | Backend API base URL | `http://localhost:3000/api` |

## Features

- **Unified Feed** — Articles from Hacker News, Dev.to, and Reddit sorted by publication date
- **Source Filtering** — Filter feed to a single source
- **Search** — Search across article titles
- **Pagination** — Paginated feed (10 articles/page)
- **Dark Mode** — Persisted to localStorage
- **User Auth** — Register/login with email verification; resend verification email if the link has expired
- **Bookmarks** — Save articles (authenticated users), with optimistic UI and rollback on failure
- **User Preferences** — Source filter saved to cloud for logged-in users, localStorage for guests
- **Responsive** — Mobile-friendly layout with CSS media queries
- **Accessible** — Semantic HTML, aria-labels, focus traps on modals, keyboard navigation

## Project Structure

```
src/
├── components/
│   ├── ArticleCard.jsx    # Article display with bookmark button
│   ├── AuthModal.jsx      # Login/register modal with focus trap
│   ├── FilterBar.jsx      # Search input + source filter buttons
│   ├── LogoutModal.jsx    # Logout confirmation modal
│   └── Pagination.jsx     # Previous/Next pagination
├── services/
│   └── api.js             # Axios client with silent token refresh interceptor
├── store/
│   ├── authSlice.js       # Auth state (login, register, logout, token refresh)
│   ├── userSlice.js       # Preferences, bookmarks, optimistic updates + rollback
│   └── store.js           # Redux store
├── App.jsx                # Main component
├── main.jsx               # Entry point
└── index.css              # Global styles and responsive breakpoints
```

## Design Decisions

### Silent Token Refresh
Axios response interceptor catches 401s and automatically calls `/auth/refresh` using the HttpOnly cookie. The original request is retried with the new token — users never see auth errors unless their session is fully expired.

### Optimistic Bookmark Updates
Bookmarks update instantly in the UI before the API response. If the request fails, the Redux `toggleBookmark.rejected` handler rolls back the state automatically.

### Hybrid Preference Persistence
Guest preferences stored in localStorage. On login, cloud preferences overwrite local state (cloud is source of truth). On logout, reverts to localStorage.

### In-Memory Access Tokens
Access tokens are stored only in Redux state (never localStorage/sessionStorage) to prevent XSS exposure. Refresh tokens live in HttpOnly cookies handled entirely by the browser.

## Trade-offs & Future Improvements

- **Inline styles** — chosen for simplicity; Tailwind CSS would be better for maintainability at scale
- Would add E2E tests with Playwright with more time
- Would add real-time updates via WebSocket or SSE
- Dark mode transition animations would improve UX

### If I Had More Time

- **Forgot password** — a "Forgot password?" link in the login form, leading to an email-based reset flow (request → click link → set new password).
- **User profile page** — let users change their email address or password after login.
- **Reading history** — mark articles as read and optionally filter them out of the feed.
- **OAuth / social login** — reduce registration friction with Google or GitHub sign-in.
