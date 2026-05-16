-- Run this in your Supabase SQL editor (Dashboard → SQL Editor → New query)

create table if not exists public.profiles (
  id                   uuid primary key references auth.users(id) on delete cascade,
  stripe_customer_id   text,
  subscription_status  text default 'free',
  updated_at           timestamptz default now()
);

-- Row-level security: users can only read their own profile
alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

-- Service role (used by webhooks) bypasses RLS automatically

-- Auto-create a profile row when a new user signs up
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id)
  values (new.id)
  on conflict (id) do nothing;
  return new;
end;
$$;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
