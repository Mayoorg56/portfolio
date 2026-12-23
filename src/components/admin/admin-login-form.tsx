'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { AlertTriangle, ArrowLeft, Lock, LogIn } from 'lucide-react';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { ThemeToggle } from '@/components/theme-provider';

export function AdminLoginForm({
  supabaseConfigured,
}: {
  supabaseConfigured: boolean;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get('next') || '/admin';
  const urlError = searchParams.get('error');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(
    urlError === 'unauthorized_account'
      ? 'This Supabase account does not match the configured ADMIN_EMAIL.'
      : null,
  );

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabaseConfigured) return;

    setLoading(true);
    setError(null);

    try {
      const supabase = createSupabaseBrowserClient();
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (authError) {
        setError(authError.message);
        setLoading(false);
        return;
      }

      router.push(nextPath.startsWith('/admin') ? nextPath : '/admin');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed.');
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FAF9F6] px-4 py-12 dark:bg-[#09090B]">
      <div className="absolute top-6 right-6 left-6 flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-700 transition-colors hover:border-gold-500/60 hover:text-gold-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:text-gold-300"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Portfolio
        </Link>
        <ThemeToggle />
      </div>

      <div className="glass-panel w-full max-w-md rounded-2xl border-t-2 border-t-gold-500 p-8 dark:border-t-gold-400">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-gold-500/30 bg-gold-500/10 text-gold-700 dark:text-gold-400">
          <Lock className="h-5 w-5" />
        </div>

        <h1 className="mt-5 font-[family-name:var(--font-display)] text-2xl font-bold text-zinc-950 dark:text-zinc-50">
          Portfolio Admin Login
        </h1>
        <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400">
          Sign in with your Supabase administrator account to manage certifications,
          projects, resume PDF, and profile details.
        </p>

        {!supabaseConfigured && (
          <div className="mt-5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-800 dark:text-amber-200">
            <div className="flex items-center gap-2 font-semibold">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              Supabase Environment Variables Required
            </div>
            <p className="mt-1.5">
              Copy <code className="font-mono">.env.example</code> to{' '}
              <code className="font-mono">.env.local</code>, add your Supabase URL &amp;
              keys, run <code className="font-mono">supabase/schema.sql</code>, and create
              your admin user in Supabase Authentication.
            </p>
          </div>
        )}

        <form onSubmit={handleLogin} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
            >
              Admin Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              disabled={!supabaseConfigured}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="mayoorcn.07@gmail.com"
              className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-gold-500 focus:outline-none disabled:opacity-60 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              disabled={!supabaseConfigured}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-gold-500 focus:outline-none disabled:opacity-60 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
            />
          </div>

          {error && (
            <p className="rounded-lg bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:text-red-300">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || !supabaseConfigured}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-zinc-950 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 disabled:opacity-50 dark:bg-gold-400 dark:text-zinc-950 dark:hover:bg-gold-300"
          >
            <LogIn className="h-4 w-4" />
            {loading ? 'Signing in...' : 'Sign In to Admin Panel'}
          </button>
        </form>
      </div>
    </div>
  );
}
