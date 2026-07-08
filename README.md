# WeSync

A modern task management application for teams — like Trello, but more advanced. Built with React Native and a Node.js backend.

## Features

- **Communities** — Create multiple workspaces/categories for different teams or projects
- **Member management** — Invite people by email, manage roles, remove members
- **Email invitations** — Token-based invites; new users register and auto-join
- **Kanban board** — Drag-style workflow with To Do → In Progress → Review → Done
- **Task management** — Assignees, priorities, labels, due dates
- **Advanced filters** — Search, status, priority, assignee, overdue, sorting
- **Modern dark UI** — Built with twrnc (Tailwind) and TanStack Query

## Project Structure

```
WeSync/              # React Native mobile app
WeSyncBackend/       # Node.js Express API
```

## Getting Started

### 1. Backend

```bash
cd WeSyncBackend
cp .env.example .env
npm install
npm run db:generate
npm run db:push
npm run dev
```

API runs at `http://localhost:3001`

### 2. Mobile App

```bash
# From project root
npm install
cd ios && pod install && cd ..

# Start Metro
npm start

# Run on iOS
npm run ios

# Run on Android
npm run android
```

### API URL Configuration

The app connects to:
- **iOS Simulator:** `http://localhost:3001`
- **Android Emulator:** `http://10.0.2.2:3001`

Edit `src/utils/config.ts` for physical devices (use your machine's local IP).

## Tech Stack

### Frontend
- React Native 0.86
- TanStack Query (server state)
- twrnc (Tailwind CSS)
- React Navigation
- Axios + AsyncStorage

### Backend
- Node.js + Express 5
- Prisma ORM + SQLite
- JWT authentication
- Nodemailer (optional SMTP for invitations)
- Zod validation

## Usage Flow

1. **Register** an account
2. **Create a community** (workspace)
3. **Invite members** by email
4. **Create tasks** on the Kanban board
5. **Assign tasks**, set priorities, and update statuses
6. **Filter tasks** by status, priority, assignee, and more

## Email Invitations

Without SMTP configured, invitation links are logged to the backend console. Configure `SMTP_*` variables in `WeSyncBackend/.env` for production email delivery.
