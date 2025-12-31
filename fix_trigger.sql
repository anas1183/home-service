-- Fix for handle_new_user trigger
-- Run this in your Supabase Dashboard SQL Editor

-- 1. Drop the existing trigger and function to ensure clean state
drop trigger if exists on_auth_user_created on auth.users;
drop function if exists public.handle_new_user();

-- 2. Recreate the function with better error handling and search_path
create or replace function public.handle_new_user()
returns trigger as $$
declare
  v_name text;
  v_role public.user_role;
begin
  -- Get name from metadata or default to 'New User'
  v_name := new.raw_user_meta_data->>'name';
  if v_name is null or v_name = '' then
    v_name := 'New User';
  end if;

  -- Get role from metadata, attempt cast, default to 'customer'
  begin
    v_role := (new.raw_user_meta_data->>'role')::public.user_role;
  exception when others then
    v_role := 'customer'::public.user_role;
  end;
  
  if v_role is null then
    v_role := 'customer'::public.user_role;
  end if;

  insert into public.users (id, name, email, role)
  values (new.id, v_name, new.email, v_role);
  
  return new;
end;
$$ language plpgsql security definer set search_path = public, pg_temp;

-- 3. Recreate the trigger
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Check if user_role type exists, if not create it (Safety measure)
do $$
begin
  if not exists (select 1 from pg_type where typname = 'user_role') then
    create type public.user_role as enum ('customer', 'provider', 'admin');
  end if;
end
$$;
