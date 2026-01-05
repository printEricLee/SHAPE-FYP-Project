# SHAPE FYP Project

## Overview
Full-stack project with a Node.js/Express API and an Angular frontend.

## Tech stack
- Frontend: Angular 20 (TypeScript)
- Backend: Node.js (CommonJS) with Express
- Database: MySQL client libraries present (mysql/mysql2)

## Project layout
- System/backend: Node.js Express service (entry: index.js)
- System/frontend: Angular app (Angular CLI 20 scripts)

## Running locally
- Frontend: from System/frontend, run `npm install` then `npm start` (serves on 4200).
- Backend: from System/backend, run `npm install` then `node index.js` (default 3000 if coded that way).

## Docker
- dockerfile: Node base image for building/running the app.
- docker-compose.yml: services for backend (3000) and frontend (4200); adjust as needed.
