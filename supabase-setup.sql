create table public.contacts (
  id int primary key,
  name text not null,
  location text not null,
  phone text not null
);
alter table public.contacts enable row level security;
grant select on public.contacts to anon, authenticated;
create policy "Read sample contacts"
on public.contacts for select
to anon, authenticated using (true);

insert into public.contacts values
(1, 'Anna Malik', 'Multan', '0300-0000000'),
(2, 'Ali Khan', 'Islamabad', '0300-0000000'),
(3, 'Sara Ahmed', 'Karachi', '0300-0000000'),
(4, 'Hamza Ali', 'Lahore', '0300-0000000'),
(5, 'Zain Abbas', 'Rawalpindi', '0300-0000000'),
(6, 'Areeba Noor', 'Multan', '0300-0000000'),
(7, 'Usman Raza', 'Faisalabad', '0300-0000000'),
(8, 'Hira Shah', 'Karachi', '0300-0000000');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default '',
  location text not null default '',
  phone text not null default ''
);
alter table public.profiles enable row level security;
grant select, insert, update on public.profiles to authenticated;
create policy "Read own profile"
on public.profiles for select to authenticated
using (auth.uid() = id);
create policy "Create own profile"
on public.profiles for insert to authenticated
with check (auth.uid() = id);
create policy "Update own profile"
on public.profiles for update to authenticated
using (auth.uid() = id) with check (auth.uid() = id);

alter publication supabase_realtime add table public.contacts;