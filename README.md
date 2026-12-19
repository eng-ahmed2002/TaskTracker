# TaskTracker

A full-stack task management app (Trello-style) built with **ASP.NET Core** and **Angular**.
Create projects, invite members, and manage tasks on a drag-and-drop Kanban board.

## Features

- **Authentication**: register / login with JWT, password hashing via ASP.NET Core Identity
- **Projects**: create, edit, delete (owner only); each user only sees projects they belong to
- **Members**: the owner adds or removes members by email
- **Kanban board**: To Do / In Progress / Done with drag and drop (status persisted through the API)
- **Tasks**: CRUD, priority, due date, assignment to project members
- **Search & filter**: debounced search and priority filter
- **Pagination & sorting** on the tasks API
- **Comments** on tasks
- **Dark mode** and responsive layout

## Screenshots

### Login
![Login](docs/screenshots/login.png)

### Projects
![Projects](docs/screenshots/projects.png)

### Kanban board
| Light | Dark |
|---|---|
| ![Kanban light](docs/screenshots/kanban-light.png) | ![Kanban dark](docs/screenshots/kanban-dark.png) |

### Task comments
![Comments](docs/screenshots/comments.png)

### API documentation (Swagger)
![Swagger](docs/screenshots/swagger.png)

## Tech Stack

**Backend**
- ASP.NET Core Web API (.NET 10)
- Entity Framework Core + SQL Server
- ASP.NET Core Identity + JWT Bearer authentication
- Swagger (Swashbuckle)
- Layered architecture: `Api` / `Core` / `Infrastructure` / `Tests`

**Frontend**
- Angular (standalone components, signals, functional guards and interceptors)
- Angular Material + CDK (drag and drop)
- Reactive Forms, RxJS, lazy-loaded routes

## Architecture

```
TaskTracker/
├── TaskTracker.Api/             Controllers, middleware, Program.cs
├── TaskTracker.Core/            Entities, DTOs, interfaces, enums
├── TaskTracker.Infrastructure/  DbContext, migrations, services
├── TaskTracker.Tests/           xUnit tests
└── task-tracker-ui/             Angular app
```

Key decisions:
- **DTOs everywhere**, so entities (and password hashes) are never exposed.
- **Authorization enforced in the services**: every query is filtered by the user id from the JWT, so users cannot read or modify other users' data.
- **Global exception middleware** turns exceptions into consistent JSON errors.
- **Pagination in the database** (`Skip` / `Take`) with a maximum page size.
- **Optimistic UI updates** on drag and drop, rolled back if the API call fails.
- **JWT secret kept out of source control** (User Secrets in development).

## Database

Main tables: `Projects`, `ProjectMembers` (many-to-many between users and projects), `Tasks`, `Comments`, plus the ASP.NET Identity tables.

![ERD](docs/screenshots/erd.png)

## Getting Started

### Prerequisites
- .NET SDK 10
- Node.js 20+ and Angular CLI
- SQL Server (LocalDB or full)

### 1. Backend

```bash
git clone https://github.com/eng-ahmed2002/TaskTracker.git
cd TaskTracker
```

Set your connection string in `TaskTracker.Api/appsettings.json`, then set the JWT key as a user secret (at least 32 characters):

```bash
dotnet user-secrets init --project TaskTracker.Api
dotnet user-secrets set "Jwt:Key" "your-long-random-secret-key-32-chars-or-more" --project TaskTracker.Api
```

Create the database and run the API:

```bash
dotnet ef database update --project TaskTracker.Infrastructure --startup-project TaskTracker.Api
dotnet run --project TaskTracker.Api
```

Swagger: `https://localhost:7194/swagger`

### 2. Frontend

```bash
cd task-tracker-ui
npm install
ng serve
```

Open `http://localhost:4200`.

> If your API runs on a different port, update `apiUrl` in `task-tracker-ui/src/environments/environment.development.ts`.

## API Overview

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register |
| POST | `/api/auth/login` | Login, returns a JWT |
| GET / POST | `/api/projects` | List / create projects |
| GET / PUT / DELETE | `/api/projects/{id}` | Get / update / delete (update and delete: owner only) |
| GET / POST | `/api/projects/{id}/members` | List / add members |
| DELETE | `/api/projects/{id}/members/{userId}` | Remove a member (owner only) |
| GET | `/api/projects/{id}/tasks` | Tasks with `page`, `pageSize`, `search`, `status`, `priority`, `sortBy`, `descending` |
| POST | `/api/projects/{id}/tasks` | Create a task |
| PUT / DELETE | `/api/projects/{id}/tasks/{taskId}` | Update / delete a task |
| PATCH | `/api/projects/{id}/tasks/{taskId}/status` | Change task status |
| GET / POST | `/api/projects/{id}/tasks/{taskId}/comments` | List / add comments |
| DELETE | `/api/projects/{id}/tasks/{taskId}/comments/{commentId}` | Delete your own comment |

## Roadmap

- [ ] Unit tests for services
- [ ] Refresh tokens
- [ ] Docker and CI/CD
- [ ] Live demo deployment
- [ ] Arabic / RTL support

## Author

**Ahmed** · [GitHub](https://github.com/eng-ahmed2002)