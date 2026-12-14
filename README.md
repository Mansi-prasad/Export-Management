# ExportFlow

ExportFlow is a buyer research and lead management app for export businesses. It helps teams collect international buyer prospects, organize company and contact details, and assess leads for product fit.

## Features

- Register and sign in to a personal workspace.
- View lead totals and trends on a dashboard.
- Add, edit, search, filter, and import buyer leads from CSV.
- Check email address format. This does not verify that an inbox exists.
- Classify buyer prospects with Gemini AI, including buyer type, priority, confidence, and product-interest suggestions.
- Find research sources through external links; the app does not automatically scrape those sites.

The server also provides email template and campaign APIs for preparing outreach and recording send history.

## Technology

- Client: React, Vite, Tailwind CSS
- Server: Node.js, Express
- Database: MongoDB with Mongoose
- Authentication: JWT

## Run locally

Requirements: Node.js, npm, and a MongoDB database.

1. Configure and start the server:

   ```powershell
   cd server
   copy from .env-sample to .env
   npm install
   npm run dev
   ```

   Set env variables

   ---

2. In another terminal, start the client:

   ```powershell
   cd client
   copy from .env-sample to .env
   npm install
   npm run dev
   ```

   Set `VITE_API_URL=http://localhost:5000/api` in `client/.env`, then open `http://localhost:5173`.
