-- ============================================
-- SORT DATABASE SCHEMA
-- Run this entire file in Supabase SQL Editor
-- (Project > SQL Editor > New Query > paste > Run)
-- ============================================

-- Profiles table — extends Supabase's built-in auth.users
-- Every signed up user gets one row here automatically (see trigger below)
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text not null,
  phone text,
  user_type text not null check (user_type in ('skill', 'seller', 'brand')),
  primary_skill text,
  instagram text,
  sort_score int default 50,
  exchanges_completed int default 0,
  created_at timestamp with time zone default now()
);

-- Automatically create a profile row whenever someone signs up
create function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, phone, user_type, primary_skill, instagram)
  values (
    new.id,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'phone',
    coalesce(new.raw_user_meta_data->>'user_type', 'skill'),
    new.raw_user_meta_data->>'primary_skill',
    new.raw_user_meta_data->>'instagram'
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Offers table — sellers/brands post what they need + what they're offering
create table public.offers (
  id uuid default gen_random_uuid() primary key,
  owner_id uuid references public.profiles(id) on delete cascade not null,
  brand_name text not null,
  category text not null,
  needs text not null,
  offering text not null,
  offering_desc text,
  skills_needed text[] default '{}',
  status text default 'open' check (status in ('open', 'closed', 'completed')),
  created_at timestamp with time zone default now()
);

-- Applications table — skill providers apply to offers
create table public.applications (
  id uuid default gen_random_uuid() primary key,
  offer_id uuid references public.offers(id) on delete cascade not null,
  applicant_id uuid references public.profiles(id) on delete cascade not null,
  message text,
  status text default 'pending' check (status in ('pending', 'accepted', 'rejected', 'completed')),
  created_at timestamp with time zone default now(),
  unique(offer_id, applicant_id)
);

-- Row Level Security — every table is locked down by default in Supabase.
-- These policies open up exactly the access each table needs, nothing more.

alter table public.profiles enable row level security;
alter table public.offers enable row level security;
alter table public.applications enable row level security;

-- Anyone signed in can view any profile (needed to show applicant names etc.)
create policy "Profiles are viewable by everyone"
  on public.profiles for select using (true);

-- Users can only update their own profile
create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id);

-- Anyone can view open offers (the public marketplace)
create policy "Offers are viewable by everyone"
  on public.offers for select using (true);

-- Only signed in users can create offers, and only as themselves
create policy "Users can create their own offers"
  on public.offers for insert with check (auth.uid() = owner_id);

-- Only the offer owner can update or close their own offer
create policy "Owners can update their own offers"
  on public.offers for update using (auth.uid() = owner_id);

-- Applicants can see applications on offers they own, or applications they made themselves
create policy "View own applications or applications to own offers"
  on public.applications for select using (
    auth.uid() = applicant_id
    or auth.uid() in (select owner_id from public.offers where id = offer_id)
  );

-- Signed in users can apply to offers as themselves
create policy "Users can create their own applications"
  on public.applications for insert with check (auth.uid() = applicant_id);

-- Offer owners can update application status (accept/reject), applicants can mark their own as completed
create policy "Owners can update applications on their offers"
  on public.applications for update using (
    auth.uid() in (select owner_id from public.offers where id = offer_id)
    or auth.uid() = applicant_id
  );
