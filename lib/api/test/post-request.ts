import { NextRequest } from 'next/server'

export function postToApi(path: string, body: string, clientIp?: string) {
  const headers = new Headers({ 'content-type': 'application/json' })
  if (clientIp) headers.set('x-real-ip', clientIp)

  return new NextRequest(`https://example.com${path}`, {
    method: 'POST',
    headers,
    body,
  })
}