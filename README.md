 
# ExportFlow – Export Buyer Discovery & Email Marketing Dashboard

ExportFlow is a MERN stack-based web application designed to help businesses discover potential international buyers, manage export leads, validate email addresses, classify buyers using AI, and run targeted email marketing campaigns.

The platform provides a centralized dashboard for managing the buyer discovery and email outreach process, making export lead management more organized and efficient.

## 🚀 Features

### 1. Dashboard
- Overview of total leads and email statistics.
- Buyer type distribution.
- Lead analytics and visual charts.
- Recent leads and email activity.

### 2. Buyer Discovery
- Research potential international buyers.
- Access external buyer research resources.
- Import buyer data using CSV files.
- Download CSV templates.
- Detect duplicate leads during import.
- Validate imported lead information.

### 3. Lead Management
- Add, view, update, and delete leads.
- Search leads by company name or email.
- Filter leads by country, buyer type, and email status.
- Manage company and contact information.
- Paginated lead listing.

### 4. Email Validation
- Validate email address syntax.
- Identify valid, invalid, and pending email addresses.
- Filter leads based on email status.
- View email validation statistics.

### 5. AI Buyer Classification
- Classify buyers using Google Gemini AI.
- Perform individual and bulk classification.
- Identify buyer categories such as Importers, Retailers, Wholesalers, and Distributors.
- Assign High, Medium, and Low priority levels.
- Display AI-generated confidence scores and reasoning.
- Identify potential product interests.

### 6. Email Templates
- Create and manage reusable email templates.
- Customize email subjects and content.
- Personalize messages using lead information.
- Manage templates for marketing campaigns.

### 7. Email Campaigns
- Create and manage email campaigns.
- Select target leads for campaigns.
- Attach PDF documents to emails.
- Send personalized emails using Gmail SMTP.
- Track campaign sending status.
- Maintain sent and failed email counts.

### 8. Email History
- View individual email sending records.
- Track successful and failed emails.
- View recipient and campaign information.
- Filter and review email activity.

### 9. Reports & Analytics
- View lead and email statistics.
- Analyze buyer type distribution.
- Monitor campaign performance.
- Track email success and failure rates.
- Review recent email activity.

### 10. Settings
- View account information.
- Switch between Light Mode and Dark Mode.
- Save theme preferences in the browser.
- Sign out securely.

---

## 🛠️ Tech Stack

### Frontend
- React.js
- Vite
- Tailwind CSS
- React Router DOM
- Axios
- Lucide React
- Recharts

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)

### APIs & Integrations
- Google Gemini API – AI buyer classification.
- Nodemailer – Email sending.
- Gmail SMTP – Email delivery.
- Multer – PDF and CSV file uploads.
- CSV Parser – CSV data processing.

---

## 📁 Project Structure

```text
ExportFlow/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── BuyerDiscovery.jsx
│   │   │   ├── LeadManagement.jsx
│   │   │   ├── EmailValidation.jsx
│   │   │   ├── AIClassification.jsx
│   │   │   ├── EmailTemplates.jsx
│   │   │   ├── Campaigns.jsx
│   │   │   ├── EmailHistory.jsx
│   │   │   ├── Reports.jsx
│   │   │   └── Settings.jsx
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env
│   └── package.json
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   └── server.js
│   ├── uploads/
│   │   └── campaigns/
│   ├── .env
│   └── package.json
│
├── .gitignore
└── README.md
```
---

## ⚙️ Installation & Setup

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- MongoDB Atlas account or local MongoDB
- Google Gemini API key
- Gmail account with an App Password for SMTP

### 1. Clone the Repository

```bash
git clone https://github.com/Mansi-prasad/Export-Management

cd Export-Management
```

### 2. Install Backend Dependencies

```bash
cd server

npm install
```

### 3. Configure Backend Environment Variables

Create a `.env` file inside the `server` directory.

```env
PORT=5000

MONGO_URI=your_mongodb_connection_string

CLIENT_URL=http://localhost:5173

JWT_SECRET=your_jwt_secret

GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite

SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_SECURE=true

SMTP_USER=your_email@gmail.com
SMTP_PASS=your_gmail_app_password

EMAIL_FROM=your_email@gmail.com
```

Replace the placeholder values with your actual credentials.

### 4. Start the Backend Server

```bash
npm run dev
```

The backend will run at:

```text
http://localhost:5000
```

### 5. Install Frontend Dependencies

Open another terminal:

```bash
cd client

npm install
```

### 6. Configure Frontend Environment Variables

Create a `.env` file inside the `client` directory.

```env
VITE_API_URL=http://localhost:5000/api
```

### 7. Start the Frontend

```bash
npm run dev
```

The frontend will run at:

```text
http://localhost:5173
```

---

## 🔗 API Endpoints

The backend provides REST APIs for managing leads, importing CSV files, validating emails, AI classification, templates, campaigns, and email history.

| Module | Method | Endpoint |
|---|---|---|
| Leads | GET | `/api/leads` |
| Leads | POST | `/api/leads` |
| Leads | GET | `/api/leads/:id` |
| Leads | PUT | `/api/leads/:id` |
| Leads | DELETE | `/api/leads/:id` |
| CSV Import | POST | `/api/leads/import` |
| Email Validation | POST | `/api/email-validation/validate` |
| AI Classification | POST | `/api/ai-classification/:id` |
| Bulk Classification | POST | `/api/ai-classification/bulk` |
| Email Templates | GET, POST | `/api/email-templates` |
| Campaigns | GET, POST | `/api/campaigns` |
| Send Campaign | POST | `/api/campaigns/:id/send` |
| Email History | GET | `/api/campaigns/history` |

---

## 🔐 Security & Validation

- Environment variables for sensitive configuration.
- Helmet for HTTP security headers.
- CORS configuration.
- Express rate limiting.
- CSV and PDF file type and size restrictions.
- Email syntax validation.
- Input validation and duplicate lead detection.
- JWT-based authentication support.

---

## 🌐 Deployment

The application can be deployed using:

| Application | Suggested Platform |
|---|---|
| React Frontend | Vercel |
| Express Backend | Render |
| Database | MongoDB Atlas |

### Deployment Configuration

**Frontend (Vercel)**
- Root Directory: `client`
- Build Command: `npm run build`
- Output Directory: `dist`
- Environment Variable: `VITE_API_URL`

**Backend (Render)**
- Root Directory: `server`
- Build Command: `npm install`
- Start Command: `npm start`

Configure the required backend environment variables on Render and update CORS to allow your deployed frontend domain.

For production, use persistent storage or cloud object storage for uploaded PDF attachments rather than relying on an ephemeral server filesystem.

---
