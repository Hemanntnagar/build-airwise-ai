import { initializeApp, getApps, type FirebaseApp } from 'firebase/app'
import {
  browserLocalPersistence,
  getAuth,
  GoogleAuthProvider,
  setPersistence,
  signInWithPopup,
  signOut,
  type Auth,
} from 'firebase/auth'
import { doc, getFirestore, setDoc, type Firestore } from 'firebase/firestore'
import {
  lifestyleProfileSchema,
  type LifestyleProfile,
} from '@/lib/profile/schemas'

export type FirebaseClients = {
  app: FirebaseApp
  auth: Auth
  firestore: Firestore
}

function firebaseConfigFromEnv() {
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY
  const authDomain = process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID
  const appId = process.env.NEXT_PUBLIC_FIREBASE_APP_ID
  if (!apiKey || !authDomain || !projectId || !appId) return null
  return {
    apiKey,
    authDomain,
    projectId,
    appId,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  }
}

let clients: FirebaseClients | null = null

export function isFirebaseConfigured(): boolean {
  return firebaseConfigFromEnv() !== null
}

export function getFirebaseClients(): FirebaseClients | null {
  if (clients) return clients
  const config = firebaseConfigFromEnv()
  if (!config) return null
  const app = getApps().length > 0 ? getApps()[0]! : initializeApp(config)
  const auth = getAuth(app)
  const firestore = getFirestore(app)
  clients = { app, auth, firestore }
  return clients
}

export async function signInWithGoogle(): Promise<void> {
  const firebase = getFirebaseClients()
  if (!firebase) throw new Error('Firebase is not configured')
  await setPersistence(firebase.auth, browserLocalPersistence)
  const provider = new GoogleAuthProvider()
  await signInWithPopup(firebase.auth, provider)
}

export async function signOutUser(): Promise<void> {
  const firebase = getFirebaseClients()
  if (!firebase) return
  await signOut(firebase.auth)
}

export async function loadCloudProfile(uid: string): Promise<LifestyleProfile | null> {
  const firebase = getFirebaseClients()
  if (!firebase) return null
  const { getDoc } = await import('firebase/firestore')
  const snapshot = await getDoc(doc(firebase.firestore, 'profiles', uid))
  if (!snapshot.exists()) return null
  const result = lifestyleProfileSchema.safeParse(snapshot.data())
  return result.success ? result.data : null
}

export async function saveCloudProfile(uid: string, profile: LifestyleProfile): Promise<void> {
  const firebase = getFirebaseClients()
  if (!firebase) return
  const parsed = lifestyleProfileSchema.parse(profile)
  await setDoc(doc(firebase.firestore, 'profiles', uid), parsed, { merge: true })
}