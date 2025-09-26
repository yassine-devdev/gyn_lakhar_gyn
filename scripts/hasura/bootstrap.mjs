#!/usr/bin/env node
import { readFile } from 'node:fs/promises';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import process from 'node:process';
import { extractTablesFromSql, detectTenantTablesFromSql } from './bootstrap-utils.mjs';

const HASURA_ENDPOINT = process.env.HASURA_ENDPOINT || process.env.HASURA_GRAPHQL_ENDPOINT || '';
const HASURA_ADMIN_SECRET = process.env.HASURA_ADMIN_SECRET || '';
const MIGRATION_PATH = process.env.HASURA_MIGRATION_PATH || join(process.cwd(), 'db', 'migrations', '0001_initial_schema.sql');
const OUTPUT_DIR = process.env.HASURA_OUTPUT_DIR || join(process.cwd(), '.tmp', 'hasura');

if (!HASURA_ENDPOINT) {
  console.error('Missing HASURA_ENDPOINT or HASURA_GRAPHQL_ENDPOINT environment variable.');
  process.exit(1);
}

if (!HASURA_ADMIN_SECRET) {
  console.error('Missing HASURA_ADMIN_SECRET environment variable.');
  process.exit(1);
}

const METADATA_HEADERS = {
  'Content-Type': 'application/json',
  'x-hasura-admin-secret': HASURA_ADMIN_SECRET,
};

async function extractTables() {
  const sql = await readFile(MIGRATION_PATH, 'utf8');
  return extractTablesFromSql(sql);
}

async function metadataRequest(body) {
  const res = await fetch(`${HASURA_ENDPOINT}/v1/metadata`, {
    method: 'POST',
    headers: METADATA_HEADERS,
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Hasura metadata API error (${res.status}): ${errorText}`);
  }

  return res.json();
}

async function trackTables(tables) {
  const operations = tables.map((name) => ({
    type: 'pg_track_table',
    args: {
      source: 'default',
      table: { schema: 'app', name },
    },
  }));

  const response = await metadataRequest({ type: 'bulk', args: operations });
  await saveReport('tracked-tables.json', { tables, response });
  console.log(`Tracked ${tables.length} tables in Hasura.`);
}

async function detectTenantTables(tables) {
  const sql = await readFile(MIGRATION_PATH, 'utf8');
  return detectTenantTablesFromSql(sql, tables);
}

async function applyOwnerPermissions(tables) {
  const roles = ['provider_owner', 'provider_staff'];
  const operations = [];

  for (const role of roles) {
    for (const table of tables) {
      operations.push({
        type: 'pg_create_select_permission',
        args: {
          source: 'default',
          table: { schema: 'app', name: table },
          role,
          permission: {
                  columns: ['*'],
            filter: {},
            allow_aggregations: true,
          },
        },
      });
      operations.push({
        type: 'pg_create_insert_permission',
        args: {
          source: 'default',
          table: { schema: 'app', name: table },
          role,
          permission: {
            check: {},
            columns: ['*'],
          },
        },
      });
      operations.push({
        type: 'pg_create_update_permission',
        args: {
          source: 'default',
          table: { schema: 'app', name: table },
          role,
          permission: {
            columns: ['*'],
            filter: {},
            check: {},
          },
        },
      });
      operations.push({
        type: 'pg_create_delete_permission',
        args: {
          source: 'default',
          table: { schema: 'app', name: table },
          role,
          permission: {
            filter: {},
          },
        },
      });
    }
  }

  const response = await metadataRequest({ type: 'bulk', args: operations });
  await saveReport('owner-permissions.json', { tables, roles, response });
  console.log(`Applied owner/staff permissions on ${tables.length} tables.`);
}

async function applyTenantPermissions(tables, tenantTables) {
  const tenantRoles = [
    'school_admin',
    'teacher',
    'student',
    'parent',
    'admissions_officer',
    'staff',
    'alumni',
    'partner',
  ];

  const operations = [];
  for (const table of tenantTables) {
    for (const role of tenantRoles) {
      operations.push({
        type: 'pg_create_select_permission',
        args: {
          source: 'default',
          table: { schema: 'app', name: table },
          role,
          permission: {
            columns: ['*'],
            filter: {
              _or: [
                { tenant_id: { _eq: `X-Hasura-Tenant-Id` } },
                { tenant_id: { _is_null: true } },
              ],
            },
            allow_aggregations: role === 'school_admin',
          },
        },
      });

      operations.push({
        type: 'pg_create_insert_permission',
        args: {
          source: 'default',
          table: { schema: 'app', name: table },
          role,
          permission: {
            check: {
              tenant_id: { _eq: `X-Hasura-Tenant-Id` },
            },
            columns: ['*'],
          },
        },
      });

      operations.push({
        type: 'pg_create_update_permission',
        args: {
          source: 'default',
          table: { schema: 'app', name: table },
          role,
          permission: {
            columns: ['*'],
            filter: {
              tenant_id: { _eq: `X-Hasura-Tenant-Id` },
            },
            check: {
              tenant_id: { _eq: `X-Hasura-Tenant-Id` },
            },
          },
        },
      });

      operations.push({
        type: 'pg_create_delete_permission',
        args: {
          source: 'default',
          table: { schema: 'app', name: table },
          role,
          permission: {
            filter: {
              tenant_id: { _eq: `X-Hasura-Tenant-Id` },
            },
          },
        },
      });
    }
  }

  if (operations.length === 0) {
    console.log('No tenant-scoped tables detected; skipping tenant permissions.');
    return;
  }

  const response = await metadataRequest({ type: 'bulk', args: operations });
  await saveReport('tenant-permissions.json', { tables: Array.from(tenantTables), roles: tenantRoles, response });
  console.log(`Applied tenant permissions on ${tenantTables.size} tables.`);
}

async function saveReport(relativePath, data) {
  const fullPath = join(OUTPUT_DIR, relativePath);
  await mkdir(dirname(fullPath), { recursive: true });
  await writeFile(fullPath, JSON.stringify(data, null, 2), 'utf8');
}

async function main() {
  const tables = await extractTables();
  if (tables.length === 0) {
    console.error('No tables found to track. Check the migration path.');
    process.exit(1);
  }

  console.log(`Discovered ${tables.length} tables in migration.`);

  await trackTables(tables);

  const tenantTables = await detectTenantTables(tables);
  await applyOwnerPermissions(tables);
  await applyTenantPermissions(tables, tenantTables);

  console.log('Hasura bootstrap complete. Reports saved to', OUTPUT_DIR);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
