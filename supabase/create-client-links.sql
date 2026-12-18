-- Links importantes por cliente (links, logins e senhas).
-- Regra: qualquer usuário logado cadastra; a senha é criptografada e só o dono
-- (gabrielsschollmeier@gmail.com) consegue revelar. Só ADICIONA objetos novos;
-- não altera nem apaga nenhum dado existente. Rodar uma vez no SQL Editor.

create extension if not exists pgcrypto with schema extensions;

-- Chave de criptografia: tabela sem nenhuma política (inacessível pela API).
create table if not exists public.app_secrets (
  name  text primary key,
  value text not null
);
alter table public.app_secrets enable row level security;
revoke all on public.app_secrets from anon, authenticated;

insert into public.app_secrets (name, value)
values ('client_links_key', encode(extensions.gen_random_bytes(32), 'hex'))
on conflict (name) do nothing;

create table if not exists public.client_links (
  id          uuid primary key default gen_random_uuid(),
  client_id   text not null references public.erp_clients(id) on delete cascade,
  label       text not null,
  url         text,
  username    text,
  notes       text,
  secret_enc  bytea,
  has_secret  boolean not null default false,
  created_by  text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists client_links_client_idx on public.client_links (client_id);

alter table public.client_links enable row level security;

-- Privilégios por coluna: a coluna secret_enc nunca é legível pela API.
revoke all on public.client_links from anon, authenticated;
grant select (id, client_id, label, url, username, notes, has_secret, created_by, created_at, updated_at)
  on public.client_links to authenticated;
grant insert (client_id, label, url, username, notes, created_by)
  on public.client_links to authenticated;
grant update (label, url, username, notes, updated_at)
  on public.client_links to authenticated;
grant delete on public.client_links to authenticated;

drop policy if exists client_links_select on public.client_links;
create policy client_links_select on public.client_links
  for select to authenticated using (true);

drop policy if exists client_links_insert on public.client_links;
create policy client_links_insert on public.client_links
  for insert to authenticated with check (true);

drop policy if exists client_links_update on public.client_links;
create policy client_links_update on public.client_links
  for update to authenticated using (true) with check (true);

-- Excluir: só o dono (nada some por engano).
drop policy if exists client_links_delete on public.client_links;
create policy client_links_delete on public.client_links
  for delete to authenticated
  using (lower(coalesce(auth.jwt() ->> 'email', '')) = 'gabrielsschollmeier@gmail.com');

-- Grava a senha criptografada. Qualquer logado grava se ainda não há senha;
-- trocar uma senha já salva é só do dono.
create or replace function public.client_link_set_secret(p_id uuid, p_secret text)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_key   text;
  v_has   boolean;
  v_dono  boolean := lower(coalesce(auth.jwt() ->> 'email', '')) = 'gabrielsschollmeier@gmail.com';
begin
  if auth.uid() is null then raise exception 'não autenticado'; end if;
  select has_secret into v_has from public.client_links where id = p_id;
  if not found then raise exception 'link não encontrado'; end if;
  if v_has and not v_dono then
    raise exception 'senha já cadastrada: só o dono pode alterar';
  end if;
  select value into v_key from public.app_secrets where name = 'client_links_key';
  update public.client_links
     set secret_enc = case when coalesce(p_secret, '') = '' then null
                           else pgp_sym_encrypt(p_secret, v_key) end,
         has_secret = coalesce(p_secret, '') <> '',
         updated_at = now()
   where id = p_id;
end;
$$;

-- Revela a senha: só o dono.
create or replace function public.client_link_reveal(p_id uuid)
returns text
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_key text;
  v_enc bytea;
begin
  if lower(coalesce(auth.jwt() ->> 'email', '')) <> 'gabrielsschollmeier@gmail.com' then
    raise exception 'sem permissão';
  end if;
  select value into v_key from public.app_secrets where name = 'client_links_key';
  select secret_enc into v_enc from public.client_links where id = p_id;
  if v_enc is null then return null; end if;
  return pgp_sym_decrypt(v_enc, v_key);
end;
$$;

revoke all on function public.client_link_set_secret(uuid, text) from public, anon;
revoke all on function public.client_link_reveal(uuid) from public, anon;
grant execute on function public.client_link_set_secret(uuid, text) to authenticated;
grant execute on function public.client_link_reveal(uuid) to authenticated;
