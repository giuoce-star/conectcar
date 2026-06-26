-- Tabela de veículos
create table veiculos (
  id uuid primary key default gen_random_uuid(),
  modelo text not null,
  cor text,
  kilometragem integer default 0,
  valor_compra numeric(12,2) default 0,
  valor_venda numeric(12,2) default 0,
  status text default 'Disponível',       -- Disponível | Reservado | Vendido
  estado text default 'Seminovo',         -- Novo | Seminovo | Usado
  documentacao text default 'Pendente',   -- Pendente | Em processo | OK
  ar_condicionado boolean default false,
  bancos_material text,
  bancos_cor text,
  completo boolean default false,
  foto_url text,
  criado_em timestamptz default now()
);

-- Tabela de clientes
create table clientes (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  telefone text not null,
  email text,
  cidade text,
  interesse text,
  criado_em timestamptz default now()
);

-- Tabela de negociações
create table negociacoes (
  id uuid primary key default gen_random_uuid(),
  tipo text default 'Venda',             -- Venda | Compra | Intermediação
  veiculo text not null,
  cliente text not null,
  valor numeric(12,2) default 0,
  status text default 'Em andamento',    -- Em andamento | Concluída | Cancelada
  criado_em timestamptz default now()
);

-- Storage bucket para fotos (rodar no painel do Supabase)
-- insert into storage.buckets (id, name, public) values ('fotos', 'fotos', true);

-- RLS: habilitar acesso apenas para usuários autenticados
alter table veiculos enable row level security;
alter table clientes enable row level security;
alter table negociacoes enable row level security;

create policy "auth only" on veiculos for all using (auth.role() = 'authenticated');
create policy "auth only" on clientes for all using (auth.role() = 'authenticated');
create policy "auth only" on negociacoes for all using (auth.role() = 'authenticated');
