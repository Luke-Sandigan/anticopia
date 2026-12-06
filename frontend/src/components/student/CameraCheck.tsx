import { useState } from 'react'
import { authenticatedRequest } from '../../lib/authApi'

export function CameraCheck() {
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  async function check() {
    if (!window.confirm('Allow Anticopia to send one webcam frame for face counting?')) return
    setBusy(true)
    let stream: MediaStream | undefined
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: true })
      const video = document.createElement('video')
      video.muted = true
      video.srcObject = stream
      await video.play()
      const canvas = document.createElement('canvas')
      canvas.width = video.videoWidth
      canvas.height = video.videoHeight
      canvas.getContext('2d')?.drawImage(video, 0, 0)
      const image = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.8))
      if (!image) throw new Error('Could not capture a frame.')
      stream.getTracks().forEach(track => track.stop())
      const data = await authenticatedRequest<{ faceCount: number }>('/student/camera-check', {
        method: 'POST', body: image, headers: { 'Content-Type': 'image/jpeg', 'X-Consent-Confirmed': 'true' },
      })
      setMessage('Faces detected: ' + data.faceCount)
    } catch (error) { setMessage(String(error)) }
    finally { stream?.getTracks().forEach(track => track.stop()); setBusy(false) }
  }
  return <div><button type="button" disabled={busy} onClick={check}>Test camera with one frame</button><p role="status">{message}</p></div>
}
