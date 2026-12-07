'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';
import { api } from '../../lib/api';
import type { User } from '../../lib/types';

// CSR: same as login, but creates the account first. Auth returns a token right away.
export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function register(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true);
    try {
      const { token } = await api<{ token: string; user: User }>('/auth/register', { method: 'POST', body: JSON.stringify({ name, email, password }) });
      document.cookie = `token=${token}; path=/; max-age=86400`;
      router.push('/');
    } catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  }

  return <><div className="eyebrow">AUTH SERVICE · POST /auth/register</div><h1>Register</h1>
    <section className="panel" style={{ maxWidth: 440 }}><form onSubmit={register}>
      <label>Name<input required value={name} onChange={e => setName(e.target.value)} /></label>
      <label>Email<input type="email" required value={email} onChange={e => setEmail(e.target.value)} /></label>
      <label>Password<input type="password" required value={password} onChange={e => setPassword(e.target.value)} /></label>
      <button disabled={busy}>{busy ? 'Creating account...' : 'Register'}</button></form>
      <p className="muted">Have an account? <Link href="/login" className="accent">Login</Link></p>
    </section>{error && <p className="error" role="alert">{error}</p>}</>;
}
