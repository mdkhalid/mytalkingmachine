# Voice AI Friend - MVP

## Objective

Build a simple Voice AI Friend that runs completely on localhost.

Flow:

User speaks → Browser Speech-to-Text → Express Server → OpenRouter LLM →
React Client → Browser Speech Synthesis → Speaker.

## Monorepo

Use **TurboRepo**.

    voice-ai-friend/
    ├── apps/
    │   ├── client/          # React + Vite + TS
    │   └── server/          # Express + TS
    ├── packages/
    │   ├── shared/          # Shared types/interfaces
    │   ├── eslint-config/
    │   └── tsconfig/
    ├── .gitignore
    ├── package.json
    ├── turbo.json
    └── README.md

## Client

-   React
-   Vite
-   TypeScript
-   Tailwind CSS
-   Axios
-   Browser Web Speech API
-   Browser Speech Synthesis API

## Server

-   Node.js
-   Express
-   TypeScript
-   MVC
-   SOLID
-   Provider Pattern

## AI

-   OpenRouter only.
-   Read API key and model from environment variables.
-   Never expose API key to client.

Environment variables:

``` env
PORT=5000
OPENROUTER_API_KEY=
OPENROUTER_MODEL=
OPENROUTER_BASE_URL=https://openrouter.ai/api/v1
NODE_ENV=development
```

Validate env variables at startup.

## Git

Generate:

-   .env.example
-   .gitignore

`.gitignore` must include:

``` gitignore
node_modules
dist
.env
.env.local
.env.*
!.env.example
coverage
```

## API

POST /api/chat

Request

``` json
{
  "message":"Hello"
}
```

Response

``` json
{
  "reply":"Hi! How are you doing today?"
}
```

Keep last 20 messages in memory using a ConversationService.

## Project Structure

Server should contain:

-   config
-   controllers
-   routes
-   services
-   providers
-   middleware
-   interfaces
-   dto
-   models
-   utils

Client should contain:

-   components
-   hooks
-   pages
-   services
-   context
-   types
-   utils

## Personality

The AI should behave like a close friend: - Natural conversation - Short
spoken replies - Ask follow-up questions - Friendly and humorous - Never
sound like customer support

Keep the system prompt in a dedicated configuration file.

## Quality

-   Strict TypeScript
-   ESLint
-   Prettier
-   Async/await
-   Reusable services
-   Global error middleware
-   Centralized logging

## README

Generate a complete README covering: - Features - Architecture - Folder
Structure - Installation - Environment Variables - Local Setup - API -
Future Improvements

## Local Setup

1.  Clone repository.
2.  Install dependencies from repo root.
3.  Create `apps/server/.env` from `.env.example`.
4.  Add OpenRouter API key.
5.  Run:

``` bash
npm install
npm run dev
```

6.  Open http://localhost:5173
7.  Allow microphone access.
8.  Talk with the AI.

## Future

Architecture must support: - Whisper - Kokoro - ElevenLabs - Streaming -
WebSockets - Electron - React Native - Database - Authentication -
Multiple providers

Only the provider implementation should change when replacing AI
vendors.
