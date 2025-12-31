-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Create roles enum
create type user_role as enum ('customer', 'provider', 'admin');

-- Create users table (extends auth.users)
create table public.users (
  id uuid references auth.users not null primary key,
  name text not null,
  email text not null,
  role user_role default 'customer',
  created_at timestamp with time zone default now()
);

-- Enable RLS on users
alter table public.users enable row level security;

-- Create service categories table
create table public.service_categories (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  icon text, -- Heroicon name
  created_at timestamp with time zone default now()
);

-- Enable RLS on service_categories
alter table public.service_categories enable row level security;

-- Create services table
create table public.services (
  id uuid default uuid_generate_v4() primary key,
  provider_id uuid references public.users(id) not null,
  category_id uuid references public.service_categories(id),
  name text not null,
  description text,
  price numeric not null,
  duration text, -- e.g. "2 hours"
  image_url text, -- simplified for now
  created_at timestamp with time zone default now()
);

-- Enable RLS on services
alter table public.services enable row level security;

-- Create bookings table
create table public.bookings (
  id uuid default uuid_generate_v4() primary key,
  customer_id uuid references public.users(id) not null,
  service_id uuid references public.services(id) not null,
  provider_id uuid references public.users(id) not null, -- Denormalized for easier queries
  status text default 'pending', -- pending, confirmed, completed, cancelled
  booking_date date not null,
  booking_time time not null,
  address text not null,
  phone text not null,
  created_at timestamp with time zone default now()
);

-- Enable RLS on bookings
alter table public.bookings enable row level security;

-- Create contact_messages table
create table public.contact_messages (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  email text not null,
  message text not null,
  created_at timestamp with time zone default now()
);

-- Enable RLS on contact_messages
alter table public.contact_messages enable row level security;


-- POLICIES --

-- Users:
-- Everyone can read users (needed for displaying provider names etc, limit fields in real app but strict for now)
create policy "Public profiles are viewable by everyone" on public.users for select using (true);
-- Users can update their own profile
create policy "Users can update own profile" on public.users for update using (auth.uid() = id);

-- Categories:
-- Public read
create policy "Categories are viewable by everyone" on public.service_categories for select using (true);
-- Only admin can insert/update/delete (manual insert for now or via admin dash)
create policy "Admins can manage categories" on public.service_categories for all using (
  exists (select 1 from public.users where id = auth.uid() and role = 'admin')
);

-- Services:
-- Public read
create policy "Services are viewable by everyone" on public.services for select using (true);
-- Providers can insert their own services
create policy "Providers can insert own services" on public.services for insert with check (auth.uid() = provider_id);
-- Providers can update/delete their own services
create policy "Providers can update own services" on public.services for update using (auth.uid() = provider_id);
create policy "Providers can delete own services" on public.services for delete using (auth.uid() = provider_id);

-- Bookings:
-- Customers can view their own bookings
create policy "Customers can view own bookings" on public.bookings for select using (auth.uid() = customer_id);
-- Providers can view bookings assigned to them
create policy "Providers can view assigned bookings" on public.bookings for select using (auth.uid() = provider_id);
-- Customers can insert bookings
create policy "Customers can make bookings" on public.bookings for insert with check (auth.uid() = customer_id);
-- Providers can update status of their bookings
create policy "Providers can update bookings" on public.bookings for update using (auth.uid() = provider_id);

-- Contact Messages:
-- Anyone can insert
create policy "Anyone can submit contact message" on public.contact_messages for insert with check (true);
-- Only admin can view
create policy "Admins can view contact messages" on public.contact_messages for select using (
  exists (select 1 from public.users where id = auth.uid() and role = 'admin')
);

-- Trigger to handle new user signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.users (id, name, email, role)
  values (new.id, new.raw_user_meta_data->>'name', new.email, (new.raw_user_meta_data->>'role')::user_role);
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Insert some sample categories
insert into public.service_categories (name, icon) values
('Cleaning', 'SparklesIcon'),
('Plumbing', 'WrenchScrewdriverIcon'),
('Electrical', 'BoltIcon'),
('Moving', 'TruckIcon'),
('Gardening', 'SunIcon');
