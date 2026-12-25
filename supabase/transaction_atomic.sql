-- RPC atomik untuk mutasi transaksi yang memengaruhi saldo dompet.
-- Jalankan di Supabase SQL Editor setelah backup/perubahan skema terkait.
-- Kedua fungsi sengaja memakai security invoker agar RLS bawaan tabel tetap berlaku.

-- Bersihkan signature lama yang sempat salah tipe (transactions.id adalah uuid).
drop function if exists public.delete_transaction_and_update_wallet(bigint);
drop function if exists public.move_transaction_wallet(bigint, uuid);

-- Hapus transaksi lalu sesuaikan saldo dompet dalam satu transaksi database.
create or replace function public.delete_transaction_and_update_wallet(
  p_transaction_id uuid
)
returns void
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_amount numeric;
  v_wallet_id uuid;
  v_category_id bigint;
  v_category_type public.category_type;
  v_delta numeric;
begin
  delete from public.transactions t
  where t.id = p_transaction_id
  returning t.amount, t.wallet_id, t.category_id
    into v_amount, v_wallet_id, v_category_id;

  if not found then
    raise exception 'Not found';
  end if;

  select c.type
    into v_category_type
  from public.categories c
  where c.id = v_category_id;

  if v_wallet_id is not null then
    v_delta := case
      when v_category_type = 'expenses'::public.category_type then coalesce(v_amount, 0)
      else -coalesce(v_amount, 0)
    end;

    update public.wallets
       set amount = coalesce(amount, 0) + v_delta
     where id = v_wallet_id;
  end if;
end;
$$;

-- Pindahkan transaksi ke dompet lain dan sesuaikan saldo kedua dompet secara atomik.
create or replace function public.move_transaction_wallet(
  p_transaction_id uuid,
  p_new_wallet_id uuid
)
returns boolean
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_amount numeric;
  v_old_wallet_id uuid;
  v_category_id bigint;
  v_category_type public.category_type;
  v_from_delta numeric;
  v_to_delta numeric;
begin
  select t.amount, t.wallet_id, t.category_id
    into v_amount, v_old_wallet_id, v_category_id
  from public.transactions t
  where t.id = p_transaction_id
  for update;

  if not found then
    raise exception 'Transaksi tidak ditemukan';
  end if;

  if v_old_wallet_id = p_new_wallet_id then
    return false;
  end if;

  -- Kunci dompet dengan urutan deterministik untuk menghindari deadlock
  -- saat dua transaksi memindahkan dana ke arah berlawanan.
  if v_old_wallet_id is not null then
    perform 1
    from public.wallets w
    where w.id = v_old_wallet_id or w.id = p_new_wallet_id
    order by w.id
    for update;
  else
    perform 1
    from public.wallets w
    where w.id = p_new_wallet_id
    for update;
  end if;

  select c.type
    into v_category_type
  from public.categories c
  where c.id = v_category_id;

  v_amount := coalesce(v_amount, 0);

  if v_category_type = 'expenses'::public.category_type then
    v_from_delta := v_amount;
    v_to_delta := -v_amount;
  else
    v_from_delta := -v_amount;
    v_to_delta := v_amount;
  end if;

  if v_old_wallet_id is not null then
    update public.wallets
       set amount = coalesce(amount, 0) + v_from_delta
     where id = v_old_wallet_id;
  end if;

  update public.wallets
     set amount = coalesce(amount, 0) + v_to_delta
   where id = p_new_wallet_id;

  update public.transactions
     set wallet_id = p_new_wallet_id
   where id = p_transaction_id;

  return true;
end;
$$;

revoke all on function public.delete_transaction_and_update_wallet(uuid) from public;
grant execute on function public.delete_transaction_and_update_wallet(uuid)
  to authenticated, service_role;

revoke all on function public.move_transaction_wallet(uuid, uuid) from public;
grant execute on function public.move_transaction_wallet(uuid, uuid)
  to authenticated, service_role;
