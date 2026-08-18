import { createClient } from '@attedance/api-client'

const client = createClient({ baseUrl: process.env.API_URL!, headers: { Authorization: `Bearer ${token}` } })

export async function uploadSelfie(blob: Blob) {
  const presigned = await client.uploads.presign.post({ purpose: 'selfie', ext: 'jpg' })
  if (!presigned.data?.url || !presigned.data?.key) throw new Error('presign failed')
  const putRes = await fetch(presigned.data.url, { method: 'PUT', body: blob, headers: { 'Content-Type': 'image/jpeg' } })
  if (!putRes.ok) throw new Error(`R2 PUT failed: ${putRes.status}`)
  return presigned.data.key
}
