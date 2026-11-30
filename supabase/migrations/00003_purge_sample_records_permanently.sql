-- Tombstone table: mencatat ID contoh yang sudah dihapus permanen
create table public.purged_sample_records (
  id text primary key,
  purged_at timestamptz not null default now()
);

alter table public.purged_sample_records enable row level security;

-- Catat seluruh ID berkas & sengketa yang ada saat ini sebagai tombstone
insert into public.purged_sample_records (id)
select id from public.service_records where kind in ('DOCUMENT', 'DISPUTE')
on conflict (id) do nothing;

-- Hapus permanen
delete from public.service_records where kind in ('DOCUMENT', 'DISPUTE');

-- Blokir upaya penulisan ulang data contoh oleh klien lama (bundle cache)
create function public.block_purged_sample_records()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if exists (select 1 from public.purged_sample_records where id = new.id) then
    return null;
  end if;
  return new;
end;
$$;

create trigger trg_block_purged_sample_records
before insert on public.service_records
for each row execute function public.block_purged_sample_records();

select kind, count(*) as total from public.service_records group by kind order by kind;