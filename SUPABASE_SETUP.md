# Supabase Setup Guide for HRMS

Follow these exact steps to set up your database backend.

## Phase 1: Create Project

1.  Go to [Supabase.com](https://supabase.com/) and click **"Start your project"**.
2.  Sign in with GitHub or email.
3.  Click **"New Project"**.
4.  Select your Organization (or create one).
5.  **Name**: `HRMS-App` (or any name you like).
6.  **Database Password**: Generate a strong password and **SAVE IT** somewhere safe.
7.  **Region**: Choose a region close to you (e.g., Mumbai, Singapore, US East).
8.  Click **"Create new project"**.
9.  Wait for a few minutes while the database is being provisioned.

## Phase 2: Get Credentials

Once the project is ready (green "Active" status):

1.  Go to **Project Settings** (gear icon at the bottom of the left sidebar).
2.  Click on **API** in the side menu.
3.  **Project URL**: Copy this URL.
    *   Paste it into `server/.env` as `SUPABASE_URL`.
    *   Paste it into `client/.env` as `VITE_SUPABASE_URL`.
4.  **Project API Keys**:
    *   **anon public**: Copy this key.
        *   Paste it into `client/.env` as `VITE_SUPABASE_ANON_KEY`.
    *   **service_role** (secret): Click "Reveal" and copy this key.
        *   Paste it into `server/.env` as `SUPABASE_SERVICE_ROLE_KEY`.

## Phase 3: Setup Database Tables

1.  In the Supabase Dashboard, click on the **SQL Editor** icon (looks like a terminal `>_`) in the left sidebar.
2.  Click **"New Query"**.
3.  Copy the **ENTIRE** content of the file `database/schema.sql` from your project folder.
    *   *I have pasted the content below for your convenience:*

```sql
-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ROLES TABLE
create table roles (
  id uuid default uuid_generate_v4() primary key,
  name text not null unique check (name in ('admin', 'hr', 'manager', 'employee')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- DEPARTMENTS TABLE
create table departments (
  id uuid default uuid_generate_v4() primary key,
  name text not null unique,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- EMPLOYEES TABLE
create table employees (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users(id),
  first_name text not null,
  last_name text not null,
  email text not null unique,
  phone text,
  role_id uuid references roles(id),
  department_id uuid references departments(id),
  joining_date date not null,
  salary numeric(10, 2),
  manager_id uuid references employees(id),
  profile_picture_url text,
  is_active boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- ATTENDANCE TABLE
create table attendance (
  id uuid default uuid_generate_v4() primary key,
  employee_id uuid references employees(id) not null,
  date date not null,
  clock_in timestamp with time zone,
  clock_out timestamp with time zone,
  total_hours numeric(5, 2),
  status text check (status in ('present', 'absent', 'half_day', 'leave')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(employee_id, date)
);

-- LEAVES TABLE
create table leaves (
  id uuid default uuid_generate_v4() primary key,
  employee_id uuid references employees(id) not null,
  leave_type text not null check (leave_type in ('sick', 'casual', 'earned')),
  start_date date not null,
  end_date date not null,
  reason text,
  status text default 'pending' check (status in ('pending', 'approved', 'rejected')),
  approved_by uuid references employees(id),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- PAYROLL TABLE
create table payroll (
  id uuid default uuid_generate_v4() primary key,
  employee_id uuid references employees(id) not null,
  month int not null,
  year int not null,
  basic_salary numeric(10, 2) not null,
  deductions numeric(10, 2) default 0,
  net_salary numeric(10, 2) not null,
  status text default 'pending' check (status in ('pending', 'paid')),
  generated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(employee_id, month, year)
);

-- DOCUMENTS TABLE
create table documents (
  id uuid default uuid_generate_v4() primary key,
  employee_id uuid references employees(id) not null,
  name text not null,
  file_url text not null,
  file_type text,
  uploaded_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS POLICIES
alter table employees enable row level security;
alter table attendance enable row level security;
alter table leaves enable row level security;
alter table payroll enable row level security;
alter table documents enable row level security;

create policy "Employees can view own profile" on employees for select using (auth.uid() = user_id);
create policy "HR and Admin can view all profiles" on employees for select using (exists (select 1 from employees e join roles r on e.role_id = r.id where e.user_id = auth.uid() and r.name in ('admin', 'hr')));

-- SEED ROLES
insert into roles (name) values ('admin'), ('hr'), ('manager'), ('employee') on conflict do nothing;
```

4.  Click **"Run"** (bottom right of the SQL editor).
5.  You should see "Success" in the results.

## Phase 4: Setup Storage

1.  Click on the **Storage** icon (folder icon) in the left sidebar.
2.  Click **"New Bucket"**.
3.  **Name**: `documents`.
4.  **Public bucket**: Toggle this **ON**.
5.  Click **"Save"**.

## Phase 5: Final Steps

1.  Now that you have updated your `.env` files in Phase 2, restart your servers.
2.  Run `node seed_admin.js` in the `server` folder to create your admin user.
3.  Login with `admin@company.com` / `password123`.
