-- ============ SERVICE RECORDS (documents, disputes, consultations) ============
create table public.service_records (
  id text primary key,
  kind text not null check (kind in ('DOCUMENT', 'DISPUTE', 'CONSULTATION')),
  ticket_number text not null,
  status text not null,
  data jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index service_records_kind_idx on public.service_records (kind, created_at desc);
create index service_records_ticket_idx on public.service_records (ticket_number);

alter table public.service_records enable row level security;

create policy service_records_select on public.service_records
  for select to anon, authenticated using (true);
create policy service_records_insert on public.service_records
  for insert to anon, authenticated with check (true);
create policy service_records_update on public.service_records
  for update to anon, authenticated using (true) with check (true);
create policy service_records_delete on public.service_records
  for delete to anon, authenticated using (true);

-- ============ ADMIN ACCOUNTS (never exposed directly) ============
create table public.admin_accounts (
  id text primary key,
  name text not null,
  nip text not null,
  username text not null unique,
  email text not null,
  password text not null,
  role text not null check (role in ('SUPER_ADMIN', 'MEDIATOR', 'VERIFIER')),
  position text not null,
  is_active boolean not null default true,
  avatar_url text,
  last_login text,
  created_at timestamptz not null default now()
);

alter table public.admin_accounts enable row level security;

-- ============ AUDIT LOGS ============
create table public.audit_logs (
  id text primary key,
  timestamp text not null,
  actor_name text not null,
  actor_nip text not null,
  actor_role text not null,
  module text not null,
  action text not null,
  details text not null,
  ip_address text,
  created_at timestamptz not null default now()
);

create index audit_logs_created_idx on public.audit_logs (created_at desc);

alter table public.audit_logs enable row level security;

create policy audit_logs_select on public.audit_logs
  for select to anon, authenticated using (true);
create policy audit_logs_insert on public.audit_logs
  for insert to anon, authenticated with check (true);

-- ============ APP SETTINGS (quota config) ============
create table public.app_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.app_settings enable row level security;

create policy app_settings_select on public.app_settings
  for select to anon, authenticated using (true);
create policy app_settings_insert on public.app_settings
  for insert to anon, authenticated with check (true);
create policy app_settings_update on public.app_settings
  for update to anon, authenticated using (true) with check (true);

-- ============ SECURITY DEFINER FUNCTIONS ============
create function public.list_admin_accounts()
returns jsonb
language sql
security definer
set search_path = public
as $$
  select coalesce(jsonb_agg(row_to_json(t) order by t.created_at), '[]'::jsonb)
  from (
    select id, name, nip, username, email, role, position,
           is_active as "isActive", avatar_url as "avatarUrl",
           last_login as "lastLogin", created_at
    from public.admin_accounts
  ) t;
$$;

create function public.authenticate_admin(p_identifier text, p_password text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_acc public.admin_accounts;
  v_now text := to_char(now() at time zone 'Asia/Jakarta', 'YYYY-MM-DD HH24:MI');
begin
  select * into v_acc
  from public.admin_accounts
  where lower(username) = lower(trim(p_identifier))
     or lower(email) = lower(trim(p_identifier))
  limit 1;

  if v_acc.id is null then
    return jsonb_build_object('success', false, 'error', 'Akun tidak ditemukan.');
  end if;

  if not v_acc.is_active then
    return jsonb_build_object('success', false, 'error', 'Akun dinonaktifkan oleh administrator.');
  end if;

  if v_acc.password <> p_password then
    return jsonb_build_object('success', false, 'error', 'Kata sandi tidak sesuai.');
  end if;

  update public.admin_accounts set last_login = v_now where id = v_acc.id;

  return jsonb_build_object(
    'success', true,
    'account', jsonb_build_object(
      'id', v_acc.id, 'name', v_acc.name, 'nip', v_acc.nip,
      'username', v_acc.username, 'email', v_acc.email,
      'role', v_acc.role, 'position', v_acc.position,
      'isActive', v_acc.is_active, 'avatarUrl', v_acc.avatar_url,
      'lastLogin', v_now
    )
  );
end;
$$;

create function public.admin_sync_accounts(p_accounts jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_keep text[];
begin
  select array_agg(x ->> 'id') into v_keep
  from jsonb_array_elements(p_accounts) x;

  delete from public.admin_accounts
  where not (id = any (coalesce(v_keep, array[]::text[])));

  insert into public.admin_accounts
    (id, name, nip, username, email, password, role, position, is_active, avatar_url, last_login)
  select
    x ->> 'id',
    x ->> 'name',
    x ->> 'nip',
    x ->> 'username',
    x ->> 'email',
    coalesce(x ->> 'password', ''),
    x ->> 'role',
    x ->> 'position',
    coalesce((x ->> 'isActive')::boolean, true),
    x ->> 'avatarUrl',
    x ->> 'lastLogin'
  from jsonb_array_elements(p_accounts) x
  on conflict (id) do update set
    name = excluded.name,
    nip = excluded.nip,
    username = excluded.username,
    email = excluded.email,
    password = case when excluded.password = '' then public.admin_accounts.password else excluded.password end,
    role = excluded.role,
    position = excluded.position,
    is_active = excluded.is_active,
    avatar_url = excluded.avatar_url,
    last_login = excluded.last_login;

  return jsonb_build_object('success', true);
exception
  when unique_violation then
    return jsonb_build_object('success', false, 'error', 'Username sudah digunakan akun lain.');
end;
$$;

grant execute on function public.list_admin_accounts() to anon, authenticated;
grant execute on function public.authenticate_admin(text, text) to anon, authenticated;
grant execute on function public.admin_sync_accounts(jsonb) to anon, authenticated;

-- ============ SEED: OFFICER ACCOUNTS ============
insert into public.admin_accounts
  (id, name, nip, username, email, password, role, position, is_active, last_login)
values
  ('adm-01', 'Bambang Wijaya, S.STP., M.AP.', '19810315 200212 1 003', 'superadmin',
   'admin.hi@bangka.go.id', 'AdminBangka2026!', 'SUPER_ADMIN',
   'Kepala Seksi Hubungan Industrial & Syarat Kerja', true, '2026-03-02 08:15'),
  ('adm-02', 'Drs. Hendra Gunawan, M.Si.', '19740512 199903 1 004', 'mediator_hendra',
   'hendra.mediator@bangka.go.id', 'MediatorBangka2026!', 'MEDIATOR',
   'Mediator Hubungan Industrial Ahli Madya', true, '2026-03-01 14:22'),
  ('adm-03', 'Siti Rahmawati, S.Sos.', '19840218 200902 2 003', 'verifikator_siti',
   'siti.verifikator@bangka.go.id', 'Verifikator2026!', 'VERIFIER',
   'Verifikator Berkas & Telaah Yuridis', true, '2026-03-02 09:40');

-- ============ SEED: QUOTA CONFIG ============
insert into public.app_settings (key, value)
values ('quota_config', '{
  "ppDailyLimit": 15,
  "pkbDailyLimit": 10,
  "lksDailyLimit": 20,
  "disputeDailyLimit": 8,
  "maxProcessingDays": 7,
  "operatingDays": ["Senin", "Selasa", "Rabu", "Kamis", "Jumat"],
  "holidayNotice": "Layanan tatap muka tutup pada hari libur nasional & cuti bersama Pemkab Bangka.",
  "isOpenRegistration": true
}'::jsonb);

-- ============ REALTIME ============
alter publication supabase_realtime add table public.service_records;
alter publication supabase_realtime add table public.audit_logs;
alter publication supabase_realtime add table public.app_settings;