-- 0001_base_seed.sql
--
-- Baseline seed data for the GYN platform. Run after applying migrations.
-- Applies idempotently via ON CONFLICT / NOT EXISTS guards.

BEGIN;

-- Seed default platform tenant (provider)
INSERT INTO app.tenants (id, slug, name, type, status, subscription_status, settings)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  'provider-platform',
  'Provider Platform',
  'platform',
  'active',
  'active',
  jsonb_build_object('created_by_seed', true)
)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  type = EXCLUDED.type,
  status = EXCLUDED.status,
  subscription_status = EXCLUDED.subscription_status,
  updated_at = now();

-- Enable every module for the provider tenant
WITH modules AS (
  SELECT unnest(enum_range(NULL::app.module_code)) AS module_code
)
INSERT INTO app.tenant_modules (tenant_id, module_code, is_enabled)
SELECT
  t.id,
  m.module_code,
  true
FROM modules m
CROSS JOIN app.tenants t
WHERE t.slug = 'provider-platform'
ON CONFLICT (tenant_id, module_code) DO UPDATE SET
  is_enabled = EXCLUDED.is_enabled,
  enabled_at = now(),
  disabled_at = NULL;

-- Default subscription plans
INSERT INTO app.subscription_plans (id, provider_slug, name, description, price_cents, billing_interval, features)
VALUES
  (
    '00000000-0000-0000-0000-000000000101',
    'provider-platform',
    'Launch',
    'Starter plan for new schools',
    29900,
    'monthly',
    jsonb_build_object('users_included', 200, 'support', 'email')
  ),
  (
    '00000000-0000-0000-0000-000000000102',
    'provider-platform',
    'Scale',
    'Growth plan with advanced analytics',
    79900,
    'monthly',
    jsonb_build_object('users_included', 1000, 'support', 'priority', 'ai_concierge', true)
  ),
  (
    '00000000-0000-0000-0000-000000000103',
    'provider-platform',
    'Enterprise',
    'Enterprise plan with custom SLA',
    0,
    'custom',
    jsonb_build_object('users_included', 'unlimited', 'support', '24x7', 'contracts', 'custom')
  )
ON CONFLICT (id) DO UPDATE SET
  provider_slug = EXCLUDED.provider_slug,
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  price_cents = EXCLUDED.price_cents,
  billing_interval = EXCLUDED.billing_interval,
  features = EXCLUDED.features;

-- Attach platform tenant subscription to Launch plan if missing
INSERT INTO app.tenant_subscriptions (id, tenant_id, plan_id, status, start_date)
SELECT
  '00000000-0000-0000-0000-000000001001',
  t.id,
  p.id,
  'active',
  current_date
FROM app.tenants t
JOIN app.subscription_plans p ON p.id = '00000000-0000-0000-0000-000000000101'
WHERE t.slug = 'provider-platform'
ON CONFLICT (id) DO NOTHING;

COMMIT;
