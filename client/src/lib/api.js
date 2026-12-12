import axios from 'axios'

const defaultApiUrl = import.meta.env.DEV ? 'http://localhost:5000/api/v1' : ''
const apiBaseUrl = (import.meta.env.VITE_API_URL || defaultApiUrl).replace(/\/+$/, '')
const missingProductionApiUrl = !import.meta.env.DEV && !import.meta.env.VITE_API_URL
const safeMethods = new Set(['get', 'head', 'options'])
let csrfToken = ''
let csrfRequest = null

export const api = axios.create({
  baseURL: apiBaseUrl,
  withCredentials: true,
  headers: {'Content-Type': 'application/json'},
})

async function getCsrfToken() {
  if (csrfToken) return csrfToken
  if (!csrfRequest) {
    csrfRequest = api.get('/auth/csrf')
      .then((response) => {
        csrfToken = response.data.data.csrfToken
        return csrfToken
      })
      .finally(() => {
        csrfRequest = null
      })
  }
  return csrfRequest
}

api.interceptors.request.use(async (config) => {
  if (missingProductionApiUrl) {
    throw new Error('The SkillBridge API URL is not configured. Set VITE_API_URL before deploying the client.')
  }
  const method = (config.method || 'get').toLowerCase()
  if (!safeMethods.has(method) && config.url !== '/auth/csrf') {
    config.headers['X-CSRF-Token'] = await getCsrfToken()
  }
  return config
})

api.interceptors.response.use(undefined, async (error) => {
  const config = error.config
  const method = (config?.method || 'get').toLowerCase()
  if (error.response?.status === 403 && config && !config._csrfRetried && !safeMethods.has(method)) {
    config._csrfRetried = true
    csrfToken = ''
    return api.request(config)
  }
  return Promise.reject(error)
})

export function resetCsrfToken() {
  csrfToken = ''
  csrfRequest = null
}

export function getApiErrorMessage(error) {
  return error.response?.data?.message || error.message || 'The request could not be completed. Please try again.'
}

export const authApi = {
  async currentUser() {
    const response = await api.get('/auth/me')
    return response.data.data.user
  },
  async register(credentials) {
    const response = await api.post('/auth/register', credentials)
    return response.data.data.user
  },
  async signIn(credentials) {
    const response = await api.post('/auth/login', credentials)
    return response.data.data.user
  },
  async signInWithGoogle(credential) {
    const response = await api.post('/auth/google', {credential})
    return response.data.data.user
  },
  async createFirebaseSession(idToken, name) {
    const response = await api.post('/auth/firebase', {idToken, ...(name ? {name} : {})})
    return response.data.data.user
  },
  async signOut() {
    const response = await api.post('/auth/logout')
    resetCsrfToken()
    return response.data
  },
}

export const catalogApi = {
  async list(resource, params = {}) {
    const response = await api.get(`/${resource}`, {params})
    return response.data
  },
  async get(resource, slug) {
    const response = await api.get(`/${resource}/${encodeURIComponent(slug)}`)
    return response.data.data.item
  },
}

export const learningApi = {
  async listEnrollments(params = {}) {
    const response = await api.get('/enrollments', {params})
    return response.data.data.enrollments
  },
  async enroll(itemType, item) {
    const response = await api.post('/enrollments', {itemType, item})
    return response.data.data.enrollment
  },
  async getCourseProgress(enrollmentId) {
    const response = await api.get(`/enrollments/${enrollmentId}/course-progress`)
    return response.data.data
  },
  async completeLesson(enrollmentId, lessonId) {
    const response = await api.post(`/enrollments/${enrollmentId}/lessons/${lessonId}/complete`)
    return response.data.data
  },
  async updateRoadmapProgress(roadmap, stageId, status) {
    const response = await api.post('/progress', {roadmap, stageId, status})
    return response.data.data
  },
  async listProgress(params = {}) {
    const response = await api.get('/progress', {params})
    return response.data.data.progress
  },
}
