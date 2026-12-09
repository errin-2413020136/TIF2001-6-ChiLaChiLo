const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1'
).replace(/\/$/, '')

async function request(path, { method = 'GET', body, signal } = {}) {
  const token = localStorage.getItem('auth_token')
  const headers = { Accept: 'application/json' }

  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  let response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new Error('Tidak dapat terhubung ke server. Periksa koneksi API.', { cause: error })
  }

  const result = await response.json().catch(() => ({}))
  if (!response.ok) {
    const error = new Error(result.message || 'Permintaan ke server gagal.')
    error.status = response.status
    throw error
  }
  return result
}

function queryString(params = {}) {
  const query = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      query.set(key, String(value))
    }
  })
  const value = query.toString()
  return value ? `?${value}` : ''
}

export const getProducts = (params, options) =>
  request(`/products${queryString(params)}`, options)

export const getIngredients = (params, options) =>
  request(`/ingredients${queryString(params)}`, options)

export const updateProductStock = (id, payload) =>
  request(`/products/${encodeURIComponent(id)}/stock`, {
    method: 'PATCH',
    body: payload,
  })

export const updateIngredientStock = (id, payload) =>
  request(`/ingredients/${encodeURIComponent(id)}/stock`, {
    method: 'PATCH',
    body: payload,
  })

export const createSale = (payload) =>
  request('/sales', { method: 'POST', body: payload })

export const getSales = (params, options) =>
  request(`/sales${queryString(params)}`, options)

export const getBranches = (options) => request('/branches', options)

export const getBranchSummary = (id, options) =>
  request(`/branches/${encodeURIComponent(id)}/summary`, options)

export const getShifts = (params, options) =>
  request(`/shifts${queryString(params)}`, options)

export const openShift = (payload) =>
  request('/shifts/open', { method: 'POST', body: payload })

export const closeActiveShift = (payload) =>
  request('/shifts/active/close', { method: 'PATCH', body: payload })

export const getStockMovements = (params, options) =>
  request(`/stock-movements${queryString(params)}`, options)
