const API = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '')
let csrf = null
export async function request(endpoint, { method = 'GET', body } = {}) {
  if (method !== 'GET' && !csrf) {
    const response = await fetch(`${API}/index.php?route=session`, { credentials: 'include' })
    if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) throw new Error('The store API is not connected. Please configure the PHP/MySQL backend.')
    csrf = (await response.json()).csrf
  }
  const response = await fetch(`${API}/index.php?route=${encodeURIComponent(endpoint)}`, {
    credentials: 'include', method, headers: { 'Content-Type': 'application/json', ...(csrf ? { 'X-CSRF-Token': csrf } : {}) }, body: body ? JSON.stringify(body) : undefined,
  })
  if (!response.headers.get('content-type')?.includes('application/json')) throw new Error('The store API is not connected. Please configure the PHP/MySQL backend.')
  const result = await response.json()
  if (!response.ok) throw new Error(result.error || 'Something went wrong. Please try again.')
  if (result.csrf) csrf = result.csrf
  return result
}
