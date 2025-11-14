import { cookies } from 'next/headers';
import { encrypt, decrypt } from './crypto';

const SESSION_COOKIE_NAME = 'migrator_session';
const MAX_AGE = 60 * 60 * 24 * 7; // 7 days

export interface SessionData {
  sourceDbUrl?: string;
  targetDbUrl?: string;
  lastActivity: number;
}

export async function getSession(): Promise<SessionData | null> {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(SESSION_COOKIE_NAME);
  
  if (!sessionCookie) {
    return null;
  }
  
  try {
    const decrypted = decrypt(sessionCookie.value);
    const session: SessionData = JSON.parse(decrypted);
    
    if (Date.now() - session.lastActivity > MAX_AGE * 1000) {
      return null;
    }
    
    return session;
  } catch (error) {
    console.error('Failed to decrypt session:', error);
    return null;
  }
}

export async function setSession(data: Partial<SessionData>) {
  const cookieStore = await cookies();
  const existing = await getSession();
  
  const session: SessionData = {
    ...existing,
    ...data,
    lastActivity: Date.now(),
  };
  
  const encrypted = encrypt(JSON.stringify(session));
  
  cookieStore.set(SESSION_COOKIE_NAME, encrypted, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: MAX_AGE,
    path: '/',
  });
}

export async function clearSession() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}
