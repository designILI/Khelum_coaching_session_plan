-- Khelum Huddle database (Supabase / Postgres).
-- Paste this whole file into Supabase: SQL Editor > New query > Run. Safe to run again.
--
-- Roles
--   Admin       whole organisation (profiles.is_admin)
--   Driver      lead of one programme (program_members.role = 'driver'): sees all its groups and coaches,
--               adds and releases coaches, sets up groups and calendars
--   Grid coach  coach of specific groups (program_members.role = 'coach' + group_coaches)
-- Every rule below is enforced by the database itself (row level security), not only by the app.

create extension if not exists pgcrypto;

-- ---------- tables ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text default '',
  phone text default '',
  is_admin boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.programs (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text default '',
  start_date date,
  end_date date,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.program_members (
  id uuid primary key default gen_random_uuid(),
  program_id uuid not null references public.programs(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null check (role in ('driver', 'coach')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (program_id, user_id)
);

create table if not exists public.groups (
  id uuid primary key default gen_random_uuid(),
  program_id uuid not null references public.programs(id) on delete cascade,
  name text not null,
  age_group text not null default '',         -- one or more age bands, comma separated: 'U8,U10' (empty = any age)
  grade text default '',                       -- optional grade or class, e.g. 'Class 4-5'
  gender text not null default 'mixed' check (gender in ('boys', 'girls', 'mixed')),
  max_players int not null default 20 check (max_players between 1 and 200),
  level text not null default 'beginner' check (level in ('beginner', 'foundation', 'advanced')),
  venue text default '',
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.group_coaches (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (group_id, user_id)
);

create table if not exists public.invites (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  program_id uuid not null references public.programs(id) on delete cascade,
  role text not null check (role in ('driver', 'coach')),
  group_id uuid references public.groups(id) on delete set null,
  invited_by uuid default auth.uid(),
  accepted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.players (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups(id) on delete cascade,
  full_name text not null,
  gender text not null default 'other' check (gender in ('male', 'female', 'other')),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.sessions (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups(id) on delete cascade,
  date date not null,
  start_time text default '',
  end_time text default '',
  kind text not null default 'training' check (kind in ('onboarding', 'gameday', 'training')),
  status text not null default 'unplanned' check (status in ('unplanned', 'planned', 'done', 'cancelled')),
  plan jsonb,
  attendance jsonb not null default '{}'::jsonb,   -- { player_id: true/false }
  attachments jsonb not null default '[]'::jsonb,  -- [{ path, name, type, size }]
  notes text default '',
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists sessions_group_date on public.sessions (group_id, date);

create table if not exists public.player_notes (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references public.players(id) on delete cascade,
  group_id uuid not null references public.groups(id) on delete cascade,
  date date not null default current_date,
  note text not null default '',
  author_id uuid default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- stars (a good day: skill, effort, leadership, communication, teamwork) and moons (not their best day),
-- plus the follow-ups a coach logs: a one-on-one check-in, or a talk with the parents. Only the grid's coaches and drivers see these.
create table if not exists public.player_marks (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references public.players(id) on delete cascade,
  group_id uuid not null references public.groups(id) on delete cascade,
  session_id uuid references public.sessions(id) on delete set null,
  date date not null default current_date,
  kind text not null check (kind in ('star', 'moon', 'checkin', 'parents')),
  tags text[] not null default '{}',
  note text not null default '',
  author_id uuid default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists player_marks_player on public.player_marks (player_id, created_at);

-- phones that asked for alerts (Web Push); each person sees only their own
create table if not exists public.push_subs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  agent text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.library_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  kind text not null default 'Technical',
  categories text[] not null default '{}',
  ages text[] not null default '{U8,U10,U12,U13}',
  minutes int not null default 15,
  equipment text[] not null default '{}',
  instructions text[] not null default '{}',
  coaching text[] not null default '{}',
  files jsonb not null default '[]'::jsonb,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  program_id uuid not null references public.programs(id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  body text default '',
  file jsonb,  -- { path, name, type, size }
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists messages_program_time on public.messages (program_id, created_at);

-- emoji reactions to chat messages: one row per person, message and emoji
create table if not exists public.message_reactions (
  id uuid primary key default gen_random_uuid(),
  message_id uuid not null references public.messages(id) on delete cascade,
  program_id uuid not null references public.programs(id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  emoji text not null check (char_length(emoji) between 1 and 16),
  created_at timestamptz not null default now(),
  unique (message_id, user_id, emoji)
);
create index if not exists message_reactions_program on public.message_reactions (program_id);

-- topics, coaching points and player questions that coaches add in the session planner; shared with every coach
create table if not exists public.plan_words (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('topic', 'point', 'question', 'problem')),  -- problem: a coach's own words for a Fix-a-problem problem (topic = its id)
  focus text not null default '',   -- attacking, defending or both
  topic text not null default '',   -- the topic a point or question belongs to
  text text not null,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
-- older databases: allow the 'problem' kind too
alter table public.plan_words drop constraint if exists plan_words_kind_check;
alter table public.plan_words add constraint plan_words_kind_check check (kind in ('topic', 'point', 'question', 'problem'));

-- roles in a programme with a person, a deadline and one line on what is expected
create table if not exists public.program_roles (
  id uuid primary key default gen_random_uuid(),
  program_id uuid not null references public.programs(id) on delete cascade,
  title text not null,
  expect text not null default '',              -- one line: what this role is expected to do
  due date,                                     -- deadline
  user_id uuid references public.profiles(id) on delete set null,
  email text not null default '',               -- for someone invited who has not signed in yet
  done boolean not null default false,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- changes for databases made with an earlier version of this file ----------
-- programme details: { logo: {path,name,type,size}, venue, schedule, goals: [], principles: [], musts: [] }
alter table public.programs add column if not exists details jsonb not null default '{}';
alter table public.programs add column if not exists archived boolean not null default false;   -- past programmes, hidden from day-to-day screens
alter table public.invites add column if not exists full_name text default '';
alter table public.invites add column if not exists phone text default '';
alter table public.groups add column if not exists grade text default '';
alter table public.groups alter column age_group set default '';

-- ---------- helper functions (run with owner rights so policies can call them) ----------
create or replace function public.is_admin() returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select is_admin from profiles where id = auth.uid()), false) $$;

create or replace function public.program_role(p uuid) returns text language sql stable security definer set search_path = public as $$
  select role from program_members where program_id = p and user_id = auth.uid() $$;

create or replace function public.is_member(p uuid) returns boolean language sql stable security definer set search_path = public as $$
  select is_admin() or exists (select 1 from program_members where program_id = p and user_id = auth.uid()) $$;

create or replace function public.is_driver(p uuid) returns boolean language sql stable security definer set search_path = public as $$
  select is_admin() or exists (select 1 from program_members where program_id = p and user_id = auth.uid() and role = 'driver') $$;

create or replace function public.group_program(g uuid) returns uuid language sql stable security definer set search_path = public as $$
  select program_id from groups where id = g $$;

create or replace function public.coaches_group(g uuid) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from group_coaches where group_id = g and user_id = auth.uid()) $$;

-- a grid coach sees and edits only their own groups; drivers and admins see the whole programme
create or replace function public.can_edit_group(g uuid) returns boolean language sql stable security definer set search_path = public as $$
  select is_driver(group_program(g)) or coaches_group(g) $$;

create or replace function public.shares_program(other uuid) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from program_members a join program_members b on a.program_id = b.program_id
                 where a.user_id = auth.uid() and b.user_id = other) $$;

-- ---------- triggers ----------
create or replace function public.touch() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

do $$ declare t text; begin
  foreach t in array array['profiles','programs','program_members','groups','group_coaches','invites','players','sessions','player_notes','library_items','messages','plan_words','program_roles','player_marks','push_subs'] loop
    execute format('drop trigger if exists touch_%1$s on public.%1$s; create trigger touch_%1$s before update on public.%1$s for each row execute function public.touch();', t);
  end loop;
end $$;

-- new sign-in creates a profile
create or replace function public.on_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, email, full_name) values (new.id, lower(new.email), coalesce(new.raw_user_meta_data->>'full_name', ''))
  on conflict (id) do nothing;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.on_new_user();

-- only an admin can make someone an admin
create or replace function public.guard_admin_flag() returns trigger language plpgsql security definer set search_path = public as $$
begin
  -- auth.uid() is empty in the Supabase SQL editor, where the first admin is set up
  if auth.uid() is not null and not is_admin() then
    new.is_admin = old.is_admin;
    if new.email is distinct from old.email and new.email is distinct from lower(coalesce(auth.jwt()->>'email', '')) then new.email = old.email; end if;
  end if;
  return new;
end $$;
drop trigger if exists guard_admin on public.profiles;
create trigger guard_admin before update on public.profiles for each row execute function public.guard_admin_flag();

-- the person in a role may only tick it done; drivers change the rest
create or replace function public.guard_role() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not is_driver(old.program_id) then
    new.program_id = old.program_id; new.title = old.title; new.expect = old.expect; new.due = old.due; new.email = old.email;
    -- someone invited by email takes up their role when they join
    if not (old.user_id is null and new.user_id = auth.uid() and lower(old.email) = lower(coalesce(auth.jwt()->>'email', ''))) then new.user_id = old.user_id; end if;
  end if;
  return new;
end $$;
-- only an admin archives or restores a programme
create or replace function public.guard_archive() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not is_admin() then new.archived = old.archived; end if;
  return new;
end $$;
drop trigger if exists guard_archive on public.programs;
create trigger guard_archive before update on public.programs for each row execute function public.guard_archive();

-- a programme cannot end before it starts (not valid: rows saved before this check are left alone)
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'programs_end_after_start') then
    alter table public.programs add constraint programs_end_after_start check (end_date is null or start_date is null or end_date >= start_date) not valid;
  end if;
end $$;
drop trigger if exists guard_role on public.program_roles;
create trigger guard_role before update on public.program_roles for each row execute function public.guard_role();

-- a coach who creates a team becomes its coach
create or replace function public.creator_coaches_group() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if program_role(new.program_id) = 'coach' then
    insert into group_coaches (group_id, user_id) values (new.id, auth.uid()) on conflict do nothing;
  end if;
  return new;
end $$;
drop trigger if exists creator_coaches on public.groups;
create trigger creator_coaches after insert on public.groups for each row execute function public.creator_coaches_group();

-- releasing a coach from a programme also removes them from its groups
create or replace function public.release_coach() returns trigger language plpgsql security definer set search_path = public as $$
begin
  delete from group_coaches gc using groups g where gc.group_id = g.id and g.program_id = old.program_id and gc.user_id = old.user_id;
  return old;
end $$;
drop trigger if exists release_coach on public.program_members;
create trigger release_coach after delete on public.program_members for each row execute function public.release_coach();

-- called by the app after each sign-in: turns invitations for this email into memberships
create or replace function public.accept_invites() returns int language plpgsql security definer set search_path = public as $$
declare i record; n int := 0; me text := lower(coalesce(auth.jwt()->>'email', ''));
begin
  if auth.uid() is null or me = '' then return 0; end if;
  update profiles set email = me where id = auth.uid() and email is distinct from me;
  for i in select * from invites where lower(email) = me and accepted_at is null loop
    insert into program_members (program_id, user_id, role) values (i.program_id, auth.uid(), i.role)
      on conflict (program_id, user_id) do update set role = case when excluded.role = 'driver' then 'driver' else program_members.role end;
    if i.group_id is not null then
      insert into group_coaches (group_id, user_id) values (i.group_id, auth.uid()) on conflict do nothing;
    end if;
    update profiles set full_name = case when coalesce(full_name, '') = '' then coalesce(i.full_name, '') else full_name end,
      phone = case when coalesce(phone, '') = '' then coalesce(i.phone, '') else phone end where id = auth.uid();
    update program_roles set user_id = auth.uid() where program_id = i.program_id and user_id is null and lower(email) = me;
    update invites set accepted_at = now() where id = i.id;
    n := n + 1;
  end loop;
  return n;
end $$;

-- ---------- row level security ----------
alter table public.profiles enable row level security;
alter table public.programs enable row level security;
alter table public.program_members enable row level security;
alter table public.groups enable row level security;
alter table public.group_coaches enable row level security;
alter table public.invites enable row level security;
alter table public.players enable row level security;
alter table public.sessions enable row level security;
alter table public.player_notes enable row level security;
alter table public.library_items enable row level security;
alter table public.messages enable row level security;
alter table public.message_reactions enable row level security;
alter table public.plan_words enable row level security;
alter table public.program_roles enable row level security;
alter table public.player_marks enable row level security;
alter table public.push_subs enable row level security;

do $$ declare r record; begin
  for r in select policyname, tablename from pg_policies where schemaname = 'public' loop
    execute format('drop policy if exists %I on public.%I', r.policyname, r.tablename);
  end loop;
end $$;

create policy p_sel on public.profiles for select to authenticated using (id = auth.uid() or is_admin() or shares_program(id));
create policy p_upd on public.profiles for update to authenticated using (id = auth.uid() or is_admin());

create policy pr_sel on public.programs for select to authenticated using (is_member(id));
create policy pr_ins on public.programs for insert to authenticated with check (is_admin());
create policy pr_upd on public.programs for update to authenticated using (is_driver(id));
create policy pr_del on public.programs for delete to authenticated using (is_admin());

create policy pm_sel on public.program_members for select to authenticated using (is_member(program_id));
create policy pm_ins on public.program_members for insert to authenticated with check (is_admin() or (is_driver(program_id) and role = 'coach'));
create policy pm_upd on public.program_members for update to authenticated using (is_admin());
create policy pm_del on public.program_members for delete to authenticated using (is_admin() or (is_driver(program_id) and role = 'coach'));

create policy in_sel on public.invites for select to authenticated using (is_driver(program_id) or lower(email) = lower(coalesce(auth.jwt()->>'email', '')));
create policy in_ins on public.invites for insert to authenticated with check (is_admin() or (is_driver(program_id) and role = 'coach'));
create policy in_del on public.invites for delete to authenticated using (is_admin() or (is_driver(program_id) and role = 'coach'));

create policy g_sel on public.groups for select to authenticated using (is_driver(program_id) or coaches_group(id));
create policy g_ins on public.groups for insert to authenticated with check (is_driver(program_id) or program_role(program_id) = 'coach');
create policy g_upd on public.groups for update to authenticated using (can_edit_group(id));
create policy g_del on public.groups for delete to authenticated using (is_driver(program_id));

create policy gc_sel on public.group_coaches for select to authenticated using (is_member(group_program(group_id)));
create policy gc_ins on public.group_coaches for insert to authenticated with check (is_driver(group_program(group_id)));
create policy gc_del on public.group_coaches for delete to authenticated using (is_driver(group_program(group_id)));

create policy pl_all on public.players for all to authenticated using (can_edit_group(group_id)) with check (can_edit_group(group_id));
create policy se_all on public.sessions for all to authenticated using (can_edit_group(group_id)) with check (can_edit_group(group_id));
create policy pn_all on public.player_notes for all to authenticated using (can_edit_group(group_id)) with check (can_edit_group(group_id));
create policy mk_all on public.player_marks for all to authenticated using (can_edit_group(group_id)) with check (can_edit_group(group_id));
create policy ps_all on public.push_subs for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy li_sel on public.library_items for select to authenticated using (true);
create policy li_ins on public.library_items for insert to authenticated with check (created_by = auth.uid());
create policy li_upd on public.library_items for update to authenticated using (created_by = auth.uid() or is_admin());
create policy li_del on public.library_items for delete to authenticated using (created_by = auth.uid() or is_admin());

create policy pw_sel on public.plan_words for select to authenticated using (true);
create policy pw_ins on public.plan_words for insert to authenticated with check (created_by = auth.uid());
create policy pw_upd on public.plan_words for update to authenticated using (created_by = auth.uid() or is_admin());
create policy pw_del on public.plan_words for delete to authenticated using (created_by = auth.uid() or is_admin());

-- drivers set roles; the person in a role can tick it done
create policy ro_sel on public.program_roles for select to authenticated using (is_member(program_id));
create policy ro_ins on public.program_roles for insert to authenticated with check (is_driver(program_id));
create policy ro_upd on public.program_roles for update to authenticated using (is_driver(program_id) or user_id = auth.uid());
create policy ro_del on public.program_roles for delete to authenticated using (is_driver(program_id));

create policy m_sel on public.messages for select to authenticated using (is_member(program_id));
create policy m_ins on public.messages for insert to authenticated with check (is_member(program_id) and user_id = auth.uid());
create policy m_del on public.messages for delete to authenticated using (user_id = auth.uid() or is_driver(program_id));

-- people in the programme see reactions; each person adds and removes only their own, on a message of that programme
create policy mr_sel on public.message_reactions for select to authenticated using (is_member(program_id));
create policy mr_ins on public.message_reactions for insert to authenticated with check (
  user_id = auth.uid() and is_member(program_id)
  and exists (select 1 from public.messages m where m.id = message_id and m.program_id = message_reactions.program_id));
create policy mr_del on public.message_reactions for delete to authenticated using (user_id = auth.uid());

-- ---------- file storage: one private bucket, 50 MB per file ----------
-- paths: programs/<program id>/chat/..., programs/<program id>/sessions/..., library/<user id>/...
do $$ begin
  if exists (select 1 from pg_namespace where nspname = 'storage') then
    insert into storage.buckets (id, name, public, file_size_limit)
      values ('media', 'media', false, 52428800) on conflict (id) do update set file_size_limit = 52428800;
    drop policy if exists media_read on storage.objects;
    drop policy if exists media_write on storage.objects;
    drop policy if exists media_delete on storage.objects;
    create policy media_read on storage.objects for select to authenticated using (
      bucket_id = 'media' and ((storage.foldername(name))[1] = 'library'
        or ((storage.foldername(name))[1] = 'programs' and public.is_member(((storage.foldername(name))[2])::uuid))));
    create policy media_write on storage.objects for insert to authenticated with check (
      bucket_id = 'media' and (((storage.foldername(name))[1] = 'library' and (storage.foldername(name))[2] = auth.uid()::text)
        or ((storage.foldername(name))[1] = 'programs' and public.is_member(((storage.foldername(name))[2])::uuid))));
    create policy media_delete on storage.objects for delete to authenticated using (
      bucket_id = 'media' and (owner = auth.uid() or public.is_admin()));
  end if;
end $$;

-- ---------- live chat ----------
do $$ begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'messages') then
    alter publication supabase_realtime add table public.messages;
  end if;
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'player_marks') then
    alter publication supabase_realtime add table public.player_marks;
  end if;
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'message_reactions') then
    alter publication supabase_realtime add table public.message_reactions;
  end if;
end $$;

grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant execute on all functions in schema public to authenticated;
