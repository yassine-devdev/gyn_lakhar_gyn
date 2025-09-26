export function extractTablesFromSql(sql) {
  const tableRegex = /CREATE\s+TABLE\s+app\.([a-zA-Z0-9_]+)/g;
  const tables = new Set();
  let match;

  while ((match = tableRegex.exec(sql)) !== null) {
    tables.add(match[1]);
  }

  return Array.from(tables).sort();
}

export function detectTenantTablesFromSql(sql, tables) {
  const tenantTables = new Set();

  for (const table of tables) {
    const pattern = new RegExp(`CREATE\\s+TABLE\\s+app\\.${table}[^;]*;`, 'gis');
    const match = pattern.exec(sql);
    if (!match) continue;

    const block = match[0];
    if (/tenant_id\s+uuid/i.test(block)) {
      tenantTables.add(table);
    }
  }

  return tenantTables;
}
