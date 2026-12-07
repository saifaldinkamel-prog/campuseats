'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';
import { api } from '../../lib/api';
import type { User } from '../../lib/types';

// CSR: a form in the browser. The token is saved in a cookie for one day.
export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true);
    try {
      const { token } = await api<{ token: string; user: User }>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
      document.cookie = `token=${token}; path=/; max-age=86400`;
      router.push('/');
    } catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  }

  return <><div className="eyebrow">AUTH SERVICE · POST /auth/login</div><h1>Login</h1>
    <section className="panel" style={{ maxWidth: 440 }}><form onSubmit={login}>
      <label>Email<input type="email" required value={email} onChange={e => setEmail(e.target.value)} /></label>
      <label>Password<input type="password" required value={password} onChange={e => setPassword(e.target.value)} /></label>
      <button disabled={busy}>{busy ? 'Logging in...' : 'Login'}</button></form>
      <p className="muted">No account? <Link href="/register" className="accent">Register</Link></p>
    </section>{error && <p className="error" role="alert">{error}</p>}</>;
}
