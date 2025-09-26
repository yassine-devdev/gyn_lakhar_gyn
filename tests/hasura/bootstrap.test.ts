import { describe, expect, it } from 'vitest';

const utilsPromise = import('../../scripts/hasura/bootstrap-utils.mjs');

const SAMPLE_SQL = /* sql */ `
CREATE TABLE app.tenants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL
);

CREATE TABLE app.tenant_modules (
  tenant_id uuid NOT NULL,
  module_code text NOT NULL
);

CREATE TABLE app.audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid,
  event_type text NOT NULL
);

CREATE TABLE app.media_assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  url text NOT NULL
);
`;

describe('Hasura bootstrap utilities', () => {
  it('extractTablesFromSql returns sorted unique table names', async () => {
    const { extractTablesFromSql } = await utilsPromise;
    const tables = extractTablesFromSql(SAMPLE_SQL);
    expect(tables).toEqual([
      'audit_logs',
      'media_assets',
      'tenant_modules',
      'tenants',
    ]);
  });

  it('detectTenantTablesFromSql identifies tables with tenant_id columns', async () => {
    const { extractTablesFromSql, detectTenantTablesFromSql } = await utilsPromise;
    const tables = extractTablesFromSql(SAMPLE_SQL);
    const tenantTables = detectTenantTablesFromSql(SAMPLE_SQL, tables);
    expect(Array.from(tenantTables).sort()).toEqual([
      'audit_logs',
      'tenant_modules',
    ]);
  });
});
