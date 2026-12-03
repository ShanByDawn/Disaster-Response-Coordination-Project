# Respondly: Disaster Response Coordination Platform

CPRO 2101 full-stack JavaScript project by Harshan Gidda and DJ Paul.

Respondly is a course-project prototype for sharing community incident reports,
coordinating volunteer tasks, and tracking supply quantities. It uses React,
Express, MongoDB, and Mongoose. This application is not connected to emergency
services and must not be used to report a real emergency.

## Run locally

You need Node.js 20.19 or newer, npm, and a MongoDB instance.

1. From the project folder, install the workspace dependencies:

   ```powershell
   npm install
   ```

2. Copy `backend/.env.example` to `backend/.env`. Set `MONGODB_URI` to your
   MongoDB connection string and replace `JWT_SECRET` with a long random value.
3. Start both the Express API and Vite frontend:

   ```powershell
   npm run dev
   ```

4. Open the Vite URL printed in the terminal (normally
   `http://localhost:5173`). The API is at `http://localhost:5000`; its health
   check is `http://localhost:5000/api/health`.

New accounts can register as residents, volunteers, or request Manager access.
Manager requests create Resident accounts with limited permissions until an
existing Manager approves them from the **Manager requests** page. After
approval, the new Manager should sign out and back in to load their updated
permissions. To bootstrap the first Manager for a local class demo, register
normally, then change that user's `role` field to `Manager` in the local MongoDB
`users` collection using MongoDB Compass.

## Features

### Accounts and response coordination

1. **User accounts and access levels**  
   Register, sign in, and sign out as a Resident, Volunteer, or Manager.
   Manager access requires approval from an existing Manager. Passwords are
   hashed, and API routes enforce role permissions.

2. **Incident reporting**  
   Residents and volunteers can report an incident type, location, priority,
   title, and description. Managers can update report status. Reports are saved
   in MongoDB and can be linked to tasks. This demo does not contact emergency
   services.

3. **Volunteer task management**  
   Managers create tasks, link them to incidents, and optionally assign
   volunteers. Assigned volunteers can update task progress.

### Operations and overview

4. **Supply tracking**  
   Managers record supply category, quantity, availability, and storage
   location, and adjust inventory counts. Supply totals appear on the
   dashboard. The app does not track shelter occupancy or shelter locations.

5. **Incident search and filters**  
   Search report titles, locations, and descriptions. Filter reports by
   incident type, status, and priority.

6. **Main dashboard**  
   View active and high-priority incidents, open and completed tasks, tracked
   supply units, report totals, and recent reports in one place.

### Quality and usability

7. **Validation and error messages**  
   Forms check required fields and input limits. The app displays API errors
   and success messages, with validation in both the browser and backend.

8. **Responsive and accessible interface**  
   The layout adapts to smaller screens and includes labeled controls, keyboard
   focus indicators, and screen-reader labels.

## API development tools

- **Axios** sends frontend requests to the Express API from `frontend/src/api.js`.
- **CORS** allows the configured frontend origin to access the API.
- **Postman** can be used to manually test API endpoints. Start with
  `GET http://localhost:5000/api/health`; protected endpoints need a bearer
  token from registration or sign-in.

## Checks

Run the frontend lint check, backend role-middleware unit tests, and production
build from the project folder:

```powershell
npm run lint
npm test
npm run build
```

The test command covers server-side role gates and Manager registration
approval. Before presenting, also
manually verify registration, sign-in, incident submission, manager status
updates, assigned volunteer task progress, and supply count changes against
your own local MongoDB data.

## Project layout

```text
backend/
  models/
  src/
    config/
    controllers/
    middleware/
    routes/
frontend/
  src/
```
