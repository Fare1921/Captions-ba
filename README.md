# Captions.ba

Captions.ba connects deaf and hard-of-hearing people with volunteers who create subtitles for local videos. Request captions, upload `.srt` files, and watch with subtitles right in the browser.

CS412 Web Application Development, final project, Fall 2026.

## The problem

Many local videos (lectures, news, YouTube) have no captions, so deaf and hard-of-hearing people cannot follow them. Captions.ba gives them one place to ask for captions, and gives volunteers one place to find videos that need them.

## How it works

1. A **viewer** posts a request with a link to a video.
2. A **volunteer** claims the request and uploads an `.srt` file.
3. The server checks the file format and marks the request as done.
4. Anyone can watch the video with captions in the browser.

The interface is available in Bosnian and English.

## Technologies

| Part | Technology |
| --- | --- |
| Frontend | React, TypeScript, Vite, React Router, CSS Modules |
| Backend | Node.js, Express, TypeScript |
| Database | PostgreSQL with Prisma |

## Run it locally

You need Node.js, npm and a running PostgreSQL server.

**1. Backend** (first terminal)

```bash
cd backend
npm install
cp .env.example .env
```

Open `.env` and replace `YOUR_MAC_USERNAME` with your PostgreSQL user. Then:

```bash
npx prisma migrate dev
npm run dev
```

The API runs on http://localhost:3001.

**2. Frontend** (second terminal)

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. A sample subtitle file for testing is in `backend/samples/primjer.srt`.

## API

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Check that the API is running |
| GET | `/api/users` | List users |
| POST | `/api/users` | Create a user (name and role) |
| GET | `/api/requests` | List requests, filter by `status` and `language` |
| GET | `/api/requests/:id` | One request with its subtitles |
| POST | `/api/requests` | Create a request (viewers only) |
| PATCH | `/api/requests/:id` | Change the request status |
| DELETE | `/api/requests/:id?userId=` | Delete a request (owner only) |
| POST | `/api/requests/:id/subtitles` | Upload an `.srt` file (volunteers only) |
| GET | `/api/subtitles/:id` | One subtitle with its request |

## Project structure

```
backend/
  prisma/        database models and migrations
  src/index.ts   API routes
  src/srt.ts     .srt validation
frontend/
  src/pages/       one file per page
  src/components/  shared components
  src/contexts/    signed-in user and language
  src/hooks/       useUser and useLanguage
  src/utils/       .srt parsing for the player
```

## Known limitations

This is a course prototype. Users sign in with a name and a role, without a password. The server checks the subtitle format, not the quality of the text.

## Team

- Faris: setup, users, login, design
- Adem: subtitle requests
- Tarik: subtitle files and video player
