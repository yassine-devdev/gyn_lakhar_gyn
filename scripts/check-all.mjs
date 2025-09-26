import process from 'process'
import net from 'net'

const graphqlUrl = process.env.NHOST_GRAPHQL_URL
const authUrl = process.env.NHOST_AUTH_URL
const storageUrl = process.env.NHOST_STORAGE_URL
const functionsUrl = process.env.NHOST_FUNCTIONS_URL
const adminSecret = process.env.NHOST_ADMIN_SECRET || process.env.HASURA_GRAPHQL_ADMIN_SECRET
const databaseUrl = process.env.DATABASE_URL

function short(s, n = 300) {
  if (!s) return ''
  return s.length > n ? s.slice(0, n) + '...' : s
}

async function checkFetch(name, url, options = {}) {
  if (!url) {
    console.log(`${name}: no URL configured`)
    return
  }
  try {
    const res = await fetch(url, options)
    const text = await res.text()
    console.log(`${name}: ${res.status} ${res.statusText} — ${short(text.trim(), 300)}`)
  } catch (err) {
    console.log(`${name}: ERROR —`, err.message || err)
  }
}

function parseDatabaseUrl(url) {
  try {
    // postgres://user:pass@host:port/db
    const match = url.match(/^postgres:\/\/[^@]+@([^:]+):(\d+)\//)
    if (!match) return null
    return { host: match[1], port: Number(match[2]) }
  } catch (e) {
    return null
  }
}

async function checkTcp(name, host, port, timeout = 3000) {
  return new Promise((resolve) => {
    const socket = new net.Socket()
    let done = false
    socket.setTimeout(timeout)
    socket.on('connect', () => {
      if (!done) {
        done = true
        console.log(`${name}: TCP connect OK to ${host}:${port}`)
        socket.destroy()
        resolve(true)
      }
    })
    socket.on('timeout', () => {
      if (!done) {
        done = true
        console.log(`${name}: TCP connect TIMED OUT to ${host}:${port}`)
        socket.destroy()
        resolve(false)
      }
    })
    socket.on('error', (err) => {
      if (!done) {
        done = true
        console.log(`${name}: TCP connect ERROR to ${host}:${port} —`, err.message)
        socket.destroy()
        resolve(false)
      }
    })
    socket.connect(port, host)
  })
}

;(async () => {
  console.log('Starting connectivity checks...')
  console.log('---')

  // GraphQL
  await checkFetch('GraphQL', graphqlUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(adminSecret ? { 'x-hasura-admin-secret': adminSecret } : {}),
    },
    body: JSON.stringify({ query: '{ __typename }' }),
  })

  // Auth (GET root)
  await checkFetch('Auth (root)', authUrl, { method: 'GET' })

  // Storage (HEAD/GET)
  await checkFetch('Storage (root)', storageUrl, { method: 'GET' })

  // Functions (root)
  await checkFetch('Functions (root)', functionsUrl, { method: 'GET' })

  // DB TCP check
  if (databaseUrl) {
    const parsed = parseDatabaseUrl(databaseUrl)
    if (!parsed) {
      console.log('Postgres: could not parse DATABASE_URL')
    } else {
      await checkTcp('Postgres', parsed.host, parsed.port, 4000)
    }
  } else {
    console.log('Postgres: DATABASE_URL not configured')
  }

  console.log('---')
  console.log('Done')
})()
