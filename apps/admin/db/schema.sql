create table if not exists images (
  id uuid primary key default gen_random_uuid(),
  content_type text not null,
  data bytea not null,
  created_at timestamptz not null default now()
);

create table if not exists shop (
  id int primary key default 1 check (id = 1),
  name text not null default 'My Shop',
  tagline text not null default '',
  accent_color text not null default '#111111',
  logo_image_id uuid references images(id) on delete set null,
  sections jsonb not null default '[{"type":"hero","heading":"Welcome","subheading":""},{"type":"products","title":"Products"}]'
);

insert into shop (id) values (1) on conflict do nothing;

create table if not exists products (
  id serial primary key,
  name text not null,
  description text not null default '',
  price_cents int not null default 0 check (price_cents >= 0),
  image_id uuid references images(id) on delete set null,
  published boolean not null default false,
  position int not null default 0,
  created_at timestamptz not null default now()
);
