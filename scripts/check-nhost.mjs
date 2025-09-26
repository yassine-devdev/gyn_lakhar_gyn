import process from 'process'

const graphqlUrl = process.env.NHOST_GRAPHQL_URL
const authUrl = process.env.NHOST_AUTH_URL
const adminSecret = process.env.NHOST_ADMIN_SECRET

if (!graphqlUrl) {
  console.error('NHOST_GRAPHQL_URL not set in environment')
  process.exitCode = 2
}

if (!authUrl) {
  console.error('NHOST_AUTH_URL not set in environment')
  process.exitCode = 2
}

async function checkGraphQL() {
  try {
    const res = await fetch(graphqlUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(adminSecret ? { 'x-hasura-admin-secret': adminSecret } : {}),
      },
      body: JSON.stringify({ query: '{ __typename }' }),
    })

    const text = await res.text()
    console.log('GraphQL status:', res.status)
    console.log('GraphQL response snippet:', text.slice(0, 500))
  } catch (err) {
    console.error('GraphQL check failed:', err)
    process.exitCode = 3
  }
}

async function checkAuth() {
  try {
    const res = await fetch(authUrl, { method: 'GET' })
    console.log('Auth endpoint status:', res.status)
  } catch (err) {
    console.error('Auth check failed:', err)
    process.exitCode = 4
  }
}

;(async () => {
  await checkGraphQL()
  await checkAuth()
})()
