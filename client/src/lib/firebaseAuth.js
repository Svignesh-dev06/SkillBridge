const firebaseApiKey = import.meta.env.VITE_FIREBASE_API_KEY || ''
const firebaseProjectId = import.meta.env.VITE_FIREBASE_PROJECT_ID || ''

export const firebaseConfigured = Boolean(firebaseApiKey && firebaseProjectId)

async function firebaseRequest(method, body) {
  if (!firebaseConfigured) throw new Error('Firebase authentication is not configured. Set VITE_FIREBASE_API_KEY and VITE_FIREBASE_PROJECT_ID.')
  const response = await fetch(`https://identitytoolkit.googleapis.com/v1/${method}?key=${encodeURIComponent(firebaseApiKey)}`, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(body),
  })
  const result = await response.json().catch(() => ({}))
  if (!response.ok) {
    const code = result.error?.message || 'FIREBASE_AUTH_ERROR'
    const messages = {
      EMAIL_EXISTS: 'An account with this email already exists. Sign in instead.',
      EMAIL_NOT_FOUND: 'No Firebase account was found for this email.',
      INVALID_PASSWORD: 'The email or password is incorrect.',
      INVALID_LOGIN_CREDENTIALS: 'The email or password is incorrect.',
      USER_DISABLED: 'This account is disabled.',
      WEAK_PASSWORD: 'Choose a stronger password with at least 8 characters.',
      OPERATION_NOT_ALLOWED: 'This sign-in method is not enabled in Firebase Authentication.',
      API_KEY_INVALID: 'Firebase configuration is invalid. Check the web API key.',
      PROJECT_NOT_FOUND: 'The configured Firebase project could not be found.',
    }
    const error = new Error(messages[code] || 'Firebase could not complete sign-in. Check Firebase Authentication settings and try again.')
    error.code = code
    throw error
  }
  return result
}

export async function firebaseRegister({email, password}) {
  return firebaseRequest('accounts:signUp', {email, password, returnSecureToken: true})
}

export async function firebaseSignIn({email, password}) {
  return firebaseRequest('accounts:signInWithPassword', {email, password, returnSecureToken: true})
}

export async function firebaseGoogleSignIn(googleCredential) {
  const result = await firebaseRequest('accounts:signInWithIdp', {
    postBody: `id_token=${encodeURIComponent(googleCredential)}&providerId=google.com`,
    requestUri: window.location.origin,
    returnIdpCredential: true,
    returnSecureToken: true,
  })
  return result
}
