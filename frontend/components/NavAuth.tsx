'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { getToken } from '../lib/api';

// Reads the user name from the token. JWT payload (from auth-service): { sub: id, name }.
function nameFromToken(token: string): string {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(payload)).name || 'User';
  } catch {
    return 'User';
  }
}

export default function NavAuth() {
  const [name, setName] = useState<string | null>(null);
  const pathname = usePathname();
  const router = useRouter();

  // Read the cookie again after every page change (e.g. right after login).
  useEffect(() => {
    const token = getToken();
    setName(token ? nameFromToken(token) : null);
  }, [pathname]);

  function logout() {
    document.cookie = 'token=; path=/; max-age=0';
    setName(null);
    router.push('/');
    router.refresh();
  }

  if (!name) return <Link href="/login" className="nav-login">Login</Link>;
  return <span className="nav-auth"><span className="status online">● {name}</span>
    <button className="secondary" onClick={logout}>Logout</button></span>;
}
