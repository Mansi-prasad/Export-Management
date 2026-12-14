# ExportFlow Buyer Dashboard

ExportFlow is a full-stack buyer discovery and lead management application.

## Stack

- React + Vite + Tailwind CSS
- Express + Mongoose
- MongoDB
- JWT authentication

## Setup

### Server

```powershell
cd server
Copy-Item .env-sample .env
npm install
npm run dev
```

Set `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`, and `PORT` in `server/.env`.
Generate a local signing secret with
`node -e "console.log(require('crypto').randomBytes(48).toString('base64'))"`
and assign its output to `JWT_SECRET`. Keep this secret private; do not commit
`server/.env`.

### Client

```powershell
cd client
Copy-Item .env-sample .env
npm install
npm run dev
```

Set `VITE_API_URL` to `http://localhost:5000/api`.

Open `http://localhost:5173`.
