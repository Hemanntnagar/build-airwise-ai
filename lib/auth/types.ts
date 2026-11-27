export type SessionMode = 'guest' | 'authenticated'

export type AuthUser = {
  uid: string
  email: string | null
  displayName: string | null
}
