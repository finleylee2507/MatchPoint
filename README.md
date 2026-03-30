# MatchPoint

A web application for organizing and joining pickup sports games. Users can create events, browse available games, join based on skill level, and stay informed via an in-app messaging system.

![MatchPoint Demo](./src/assets/MatchPoint-1.gif)

## Features

- **Google Authentication** — Sign in with your Google account
- **Event Management** — Create, edit, and delete sports events with details like location, capacity, skill level, and duration
- **Smart Conflict Detection** — Warns users when joining events that overlap with their existing schedule
- **Participant Tracking** — View participants, available spots, and event organizer info
- **Inbox & Notifications** — Receive messages when participants join/leave your events or when events are cancelled
- **Profile Dashboard** — View upcoming and past events in a tabbed interface
- **Search** — Filter events by name from the main events page

## Tech Stack

| Layer         | Technology                                  |
| ------------- | ------------------------------------------- |
| Frontend      | React 18, React Router 6                    |
| Build Tool    | Vite 4                                      |
| UI Framework  | React Bootstrap 2.7, Font Awesome 6         |
| Backend       | Firebase (Realtime Database, Auth, Storage) |
| Notifications | react-toastify                              |
| Code Quality  | ESLint 9, Prettier 3                        |
| E2E Testing   | Cypress 12                                  |

## Project Structure

```
src/
├── components/
│   ├── events/       # EventList, EventCard, modals (Add/Edit/Delete/Participants)
│   ├── layout/       # Landing page, Navbar
│   ├── messages/     # MessageList, Message, MessageModal
│   └── user/         # Profile, UserEventCard, UserEventList, UserAvatar
├── contexts/         # AuthContext + DataContext (AppProvider)
├── hooks/            # useEventActions (shared event business logic)
├── utilities/
│   └── firebase/     # Modular Firebase utilities (auth, database, storage)
├── constants.js      # App-wide configuration values
└── App.jsx           # Root component with routing
```

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v16+)
- A [Firebase](https://firebase.google.com/) project with Realtime Database, Authentication (Google provider), and Storage enabled

### Setup

1. Clone the repository:

   ```sh
   git clone https://github.com/your-username/MatchPoint.git
   cd MatchPoint
   ```

2. Install dependencies:

   ```sh
   npm install
   ```

3. Create a `.env` file from the example:

   ```sh
   cp .env.example .env
   ```

   Fill in your Firebase project credentials.

4. Start the development server:
   ```sh
   npm run dev
   ```

### Available Scripts

| Command           | Description               |
| ----------------- | ------------------------- |
| `npm run dev`     | Start Vite dev server     |
| `npm run build`   | Production build          |
| `npm run preview` | Preview production build  |
| `npm run lint`    | Run ESLint                |
| `npm run format`  | Format code with Prettier |

## Screenshots

| Landing                                         | Events                          | Profile                        |
| ----------------------------------------------- | ------------------------------- | ------------------------------ |
| ![Landing](./src/assets/landing_screenshot.png) | ![Events](./src/assets/app.png) | ![Profile](./src/assets/8.png) |

## License

Distributed under the MIT License. See [LICENSE](LICENSE) for details.
