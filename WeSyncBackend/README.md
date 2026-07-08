# WeSync Backend

Node.js REST API for the WeSync task management application.

## Features

- JWT authentication (register, login)
- Communities with roles (owner, admin, member)
- Email invitations with token-based acceptance
- Tasks with statuses, priorities, labels, due dates, and assignees
- Advanced filtering and sorting for tasks

## Setup

```bash
cd WeSyncBackend
cp .env.example .env
npm install
npm run db:generate
npm run db:push
npm run dev
```

API runs at `http://localhost:3001`

## API Endpoints

### Auth
- `POST /api/auth/register` — Register (optional `inviteToken`)
- `POST /api/auth/login` — Login
- `GET /api/auth/me` — Current user

### Communities
- `GET /api/communities` — List user's communities
- `POST /api/communities` — Create community
- `GET /api/communities/:id` — Get community details
- `PATCH /api/communities/:id` — Update community
- `DELETE /api/communities/:id` — Delete community

### Members
- `GET /api/communities/:id/members` — List members
- `PATCH /api/communities/:id/members/:userId` — Update role
- `DELETE /api/communities/:id/members/:userId` — Remove member
- `POST /api/communities/:id/members/leave` — Leave community

### Invitations
- `GET /api/communities/:id/invitations` — List invitations
- `POST /api/communities/:id/invitations` — Invite by email
- `GET /api/invitations/token/:token` — Get invitation details
- `POST /api/invitations/accept/:token` — Accept invitation

### Tasks
- `GET /api/communities/:id/tasks` — List tasks (with filters)
- `POST /api/communities/:id/tasks` — Create task
- `GET /api/communities/:id/tasks/:taskId` — Get task
- `PATCH /api/communities/:id/tasks/:taskId` — Update task
- `DELETE /api/communities/:id/tasks/:taskId` — Delete task
- `POST /api/communities/:id/tasks/reorder` — Reorder tasks

### Task Filters (query params)
- `status`, `priority`, `assigneeId`, `search`
- `dueBefore`, `dueAfter`, `labels`
- `sortBy`, `sortOrder`, `unassigned`, `overdue`
