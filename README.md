# HRMS - Human Resource Management System

A complete, production-ready HRMS web application built with React.js, Node.js, and Supabase.

## Features

- **Employee Management**: Add, edit, delete employees. View profiles.
- **Attendance & Leave**: Daily clock-in/out, leave application and approval.
- **Payroll**: Salary calculation, payslip generation (mock), and history.
- **Role-Based Access**: Admin, HR, Manager, and Employee roles.
- **File Upload**: Document storage using Supabase Storage.

## Tech Stack

- **Frontend**: React, Vite, TailwindCSS, Lucide React
- **Backend**: Node.js, Express
- **Database**: Supabase (PostgreSQL, Auth, Storage)

## Setup Instructions

### Prerequisites
- Node.js (v16+)
- Supabase Account

### 1. Database Setup
1. Create a new project in Supabase.
2. Go to the SQL Editor and run the contents of `database/schema.sql`.
3. Create a storage bucket named `documents` and set it to public (or configure policies).

### 2. Environment Variables
Create `.env` files in `client` and `server` directories based on the provided templates.

**Server (.env)**
```
PORT=5000
SUPABASE_URL=your_supabase_url
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

**Client (.env)**
```
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_API_URL=http://localhost:5000/api
```

### 3. Installation & Running

**Backend**
```bash
cd server
npm install
npm start
```

**Frontend**
```bash
cd client
npm install
npm run dev
```

## Deployment

- **Frontend**: Deploy `client` to Vercel or Netlify.
- **Backend**: Deploy `server` to Render, Railway, or Vercel (as serverless functions).

## API Documentation

See `server/routes` for detailed API endpoints.
