# HRMS Walkthrough

## Overview
This document outlines the features implemented in the HRMS application.

## Features Implemented

### 1. Authentication
- **Login**: Users can log in using their email and password via Supabase Auth.
- **Role-Based Access**: The system checks user roles (Admin, HR, Manager, Employee) to restrict access.

### 2. Employee Management
- **List View**: View all employees with their details.
- **Add Employee**: Form to add new employees (integrates with Auth and DB).
- **Profile**: View individual employee profiles.

### 3. Attendance
- **Clock In/Out**: Real-time clock in and out functionality.
- **Status**: Visual indicators for current day's status.
- **Leave Application**: Form to apply for leaves.
- **Leave History**: View status of applied leaves.

### 4. Payroll
- **Salary History**: View monthly salary breakdown.
- **Payslip**: Option to download payslips.

### 5. Dashboard
- **Widgets**: Real-time stats for Total Employees, Present Today, Pending Leaves.
- **Recent Activity**: Placeholder for recent system events.

## Verification Steps

1. **Database**: Ensure all tables from `database/schema.sql` are created in Supabase.
2. **Backend**: Start the server (`npm start` in `server`). It should run on port 5000.
3. **Frontend**: Start the client (`npm run dev` in `client`).
4. **Login**: Use a seeded user or create one via the API/Supabase dashboard.
5. **Test Flow**:
    - Log in.
    - Clock in.
    - Apply for a leave.
    - Check the dashboard for updated stats.
