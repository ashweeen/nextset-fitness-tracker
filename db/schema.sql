create table if not exists days (
  date       date primary key,
  status     text not null check (status in ('workout', 'rest', 'missed')),
  muscles    text[] not null default '{}',
  cardio     boolean not null default false,
  updated_at timestamptz not null default now()
);

create table if not exists measurements (
  date      date primary key,
  height_cm numeric(4,1) not null check (height_cm between 100 and 250),
  weight_kg numeric(4,1) not null check (weight_kg between 25 and 300)
);

create table if not exists settings (
  id               int primary key default 1 check (id = 1),
  weekly_goal      int not null default 4 check (weekly_goal between 1 and 7),
  target_weight_kg numeric(4,1) check (target_weight_kg between 25 and 300),
  bmi_upper        numeric(3,1) not null default 25
);

create table if not exists login_attempts (
  id           bigserial primary key,
  attempted_at timestamptz not null default now()
);

alter table measurements add column if not exists updated_at timestamptz not null default now();

create table if not exists nudges (
  kind       text not null check (kind in ('day', 'weight')),
  date       date not null,
  created_at timestamptz not null default now(),
  primary key (kind, date)
);
