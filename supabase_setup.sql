-- Execute isso no SQL Editor do Supabase

-- Tabela de meses (dados financeiros)
create table meses (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  mes text not null,
  data jsonb not null,
  created_at timestamp with time zone default now()
);

alter table meses enable row level security;
create policy "Usuários veem apenas os próprios meses"
  on meses for all using (auth.uid() = user_id);

-- Tabela de configurações (logo, etc)
create table configs (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null unique,
  logo_url text,
  created_at timestamp with time zone default now()
);

alter table configs enable row level security;
create policy "Usuários veem apenas as próprias configs"
  on configs for all using (auth.uid() = user_id);
