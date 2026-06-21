-- RPC that lets an authenticated user delete their own auth account.
-- The cascade on forms → questions/responses handles all data cleanup.
create or replace function public.delete_user()
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  delete from auth.users where id = auth.uid();
end;
$$;

-- Only authenticated users can call this; they can only ever delete themselves
-- because the function deletes by auth.uid().
revoke all on function public.delete_user() from public;
grant execute on function public.delete_user() to authenticated;
