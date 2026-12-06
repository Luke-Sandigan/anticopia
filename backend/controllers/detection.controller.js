import { fail } from '../services/class.service.js'

export async function detect(request, response) {
  if (request.user.role !== 'student') fail(403, 'Student access required')
  if (request.get('X-Consent-Confirmed') !== 'true') fail(403, 'Consent required')
  if (!process.env.ANTICOPIA_API_KEY) fail(503, 'Camera check is not configured')
  if (!Buffer.isBuffer(request.body) || !request.body.length) fail(400, 'A JPEG image is required')
  const form = new FormData()
  form.append('image', new Blob([request.body], { type: 'image/jpeg' }), 'camera.jpg')
  form.append('source', 'webcam')
  form.append('consent_confirmed', 'true')
  const endpoint = new URL('/v1/detect', process.env.DETECTION_URL || 'http://127.0.0.1:8000')
  const result = await fetch(endpoint, {
    method: 'POST', body: form, redirect: 'error', signal: AbortSignal.timeout(10000),
    headers: { 'X-API-Key': process.env.ANTICOPIA_API_KEY },
  }).catch(() => fail(503, 'Camera check service is unavailable'))
  if (!result.ok) fail(502, 'Camera check failed. Please try again.')
  const data = await result.json()
  response.set('Cache-Control', 'no-store').json({ faceCount: data.face_count })
}
