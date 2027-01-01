# LeadDesk – Mini CRM Application

LeadDesk is a full-stack MERN-based Mini CRM application designed to help users manage leads, track their progress, and organize follow-up activities through a clean and responsive interface.

## Features

- **User Authentication** – Secure user registration and login using JWT.
- **Dashboard** – View lead statistics and recently added leads.
- **Lead Management** – Create, view, update, and delete leads.
- **Lead Status Tracking** – Manage leads through New, Contacted, Qualified, Converted, and Lost statuses.
- **Search and Filters** – Search leads and filter by status and source.
- **Follow-up Management** – Track overdue, today's, and upcoming follow-ups.
- **Theme Switching** – Light and dark mode.
- **Responsive Design** – Interface adapted for desktop, tablet, and mobile devices.

## Tech Stack

**Frontend**

- React.js
- JavaScript (ES6+)
- Material UI (MUI)
- React Router DOM
- Axios
- Context API

**Backend**

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- bcryptjs

**Tools**

- Git & GitHub
- Postman
- MongoDB Atlas
- Cursor IDE

## Project Structure

```text
LEADDESK-CRM/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── .env
│   └── server.js
│
├── frontend/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── services/
│   │   └── utils/
│   └── .env
│
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- Node.js and npm
- MongoDB Atlas account or local MongoDB instance
- Git

### 1. Clone the repository

```bash
git clone https://github.com/JadavNandan/LeadDesk-CRM.git
cd LeadDesk-CRM
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5001
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
CLIENT_URL=http://localhost:5173
```

Start the backend:

```bash
npm run dev
```

Backend runs at `http://localhost:5001`.

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend folder:

```env
VITE_API_URL=http://localhost:5001/api
```

Start the frontend:

```bash
npm run dev
```

Frontend runs at `http://localhost:5173`.

## Authentication

LeadDesk uses JWT-based authentication. Passwords are hashed using bcryptjs, and protected API routes require a valid Bearer token.

## Future Improvements

- Deploy the application.
- Add additional dashboard analytics.
- Improve lead activity tracking.

## Author

**Nandan Jadav**

GitHub: [JadavNandan](https://github.com/JadavNandan)

## Live Demo

**Live Application:** https://leaddesk-crm-mu.vercel.app

**Backend API:** https://leaddesk-crm-s2ey.onrender.com

**Source Code:** https://github.com/JadavNandan/LeadDesk-CRM
