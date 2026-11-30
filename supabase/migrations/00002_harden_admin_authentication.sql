create or replace function public.authenticate_admin(p_identifier text, p_password text)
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

  if coalesce(v_acc.password, '') = '' or v_acc.password <> p_password then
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

grant execute on function public.authenticate_admin(text, text) to anon, authenticated;