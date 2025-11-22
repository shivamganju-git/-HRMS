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
  user_id uuid references auth.users(id), -- Link to Supabase Auth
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

-- DOCUMENTS TABLE (For file storage references)
create table documents (
  id uuid default uuid_generate_v4() primary key,
  employee_id uuid references employees(id) not null,
  name text not null,
  file_url text not null,
  file_type text,
  uploaded_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS POLICIES (Row Level Security)
alter table employees enable row level security;
alter table attendance enable row level security;
alter table leaves enable row level security;
alter table payroll enable row level security;
alter table documents enable row level security;

-- Helper function to get current user role
create or replace function get_my_role()
returns text as $$
  select r.name
  from employees e
  join roles r on e.role_id = r.id
  where e.user_id = auth.uid()
$$ language sql security definer;

-- Policies will be added in a separate migration or manually for now
-- Basic policy: Users can see their own data
create policy "Employees can view own profile" on employees
  for select using (auth.uid() = user_id);

create policy "HR and Admin can view all profiles" on employees
  for select using (
    exists (
      select 1 from employees e
      join roles r on e.role_id = r.id
      where e.user_id = auth.uid() and r.name in ('admin', 'hr')
    )
  );

-- SEED DATA (Roles)
insert into roles (name) values ('admin'), ('hr'), ('manager'), ('employee') on conflict do nothing;
