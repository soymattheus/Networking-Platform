'use client'
import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';

type Form = {
  name: string;
  email: string;
  company?: string;
  role?: string;
};

export default function InvitePage() {
  const router = useRouter();
  const token = router.query.token;

  const [valid, setValid] = useState<boolean | null>(null);
  const [checking, setChecking] = useState(false);
  const [form, setForm] = useState<Form>({ name: '', email: '', company: '', role: '' });
  const [msg, setMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!router.isReady) return;
    if (!token) {
      setValid(false);
      return;
    }
    checkToken();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router.isReady, token]);

  async function checkToken() {
    setChecking(true);
    setError(null);
    try {
      const res = await fetch(`/api/invite/${encodeURIComponent(String(token))}`);
      if (!res.ok) {
        // tenta ler mensagem de erro, mas marca como inválido
        const d = await res.json().catch(() => ({}));
        throw new Error(d?.error || `Erro ${res.status}`);
      }
      const data = await res.json();
      setValid(Boolean(data.valid));
    } catch (err) {
      setValid(false);
      setError(err instanceof Error ? err.message : 'Erro ao verificar token');
    } finally {
      setChecking(false);
    }
  }

  function emailIsValid(email: string) {
    // validação simples de email
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  async function register(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMsg(null);
    setError(null);

    if (!emailIsValid(form.email)) {
      setError('E-mail inválido.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`/api/invite/${encodeURIComponent(String(token))}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.error || `Erro ${res.status}`);
      }

      setMsg('Cadastro completo! Você pode fechar esta aba.');
      
      setTimeout(() => {
        router.push('/');
      }, 10000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao registrar');
    } finally {
      setSubmitting(false);
    }
  }

  if (checking)
    return (
      <main className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
        <div className="text-slate-600 animate-pulse">Verificando token...</div>
      </main>
    );

  if (valid === false)
    return (
      <main className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
        <div className="max-w-xl w-full bg-white rounded-2xl shadow p-6 text-center">
          <h1 className="text-xl font-semibold text-slate-800 mb-2">Token inválido</h1>
          <p className="text-sm text-slate-500">
            O link de convite não é válido ou expirou. Se você acha que isto é um erro, peça um novo convite ao remetente.
          </p>
        </div>
      </main>
    );

  return (
    <main className="min-h-screen bg-slate-50 p-6 flex items-center justify-center">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-md p-6 md:p-8">
        <header className="mb-4">
          <h1 className="text-2xl font-semibold text-slate-800">Cadastro via convite</h1>
          <p className="text-sm text-slate-500 mt-1">
            Preencha seus dados para completar o cadastro.
          </p>
        </header>

        {error && (
          <div className="mb-4 rounded-md bg-rose-50 border border-rose-100 text-rose-800 px-4 py-2 text-sm">
            {error}
          </div>
        )}

        {msg && (
          <div className="mb-4 rounded-md bg-emerald-50 border border-emerald-100 text-emerald-800 px-4 py-2 text-sm">
            {msg}
          </div>
        )}

        <form onSubmit={register} className="grid gap-3">
          <label className="flex flex-col">
            <span className="text-sm text-slate-600 mb-1">Nome *</span>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="text-gray-700 rounded-md border border-slate-200 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-300 transition"
              placeholder="Seu nome completo"
              aria-label="Nome"
            />
          </label>

          <label className="flex flex-col">
            <span className="text-sm text-slate-600 mb-1">E-mail *</span>
            <input
              required
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="text-gray-700 rounded-md border border-slate-200 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-300 transition"
              placeholder="seu@exemplo.com"
              aria-label="E-mail"
            />
          </label>

          <label className="flex flex-col">
            <span className="text-sm text-slate-600 mb-1">Empresa</span>
            <input
              value={form.company}
              onChange={(e) => setForm({ ...form, company: e.target.value })}
              className="text-gray-700 rounded-md border border-slate-200 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-300 transition"
              placeholder="Nome da empresa (opcional)"
              aria-label="Empresa"
            />
          </label>

          <label className="flex flex-col">
            <span className="text-sm text-slate-600 mb-1">Cargo</span>
            <input
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              className="text-gray-700 rounded-md border border-slate-200 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-300 transition"
              placeholder="Seu cargo (opcional)"
              aria-label="Cargo"
            />
          </label>

          <div className="flex items-center justify-between gap-3 mt-2">
            <button
              type="submit"
              disabled={submitting || Boolean(msg)}
              className={`flex-1 inline-flex items-center justify-center rounded-lg px-4 py-2 font-medium shadow text-white transition
                ${submitting || msg ? 'bg-indigo-300 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700'}`}
            >
              {submitting ? 'Enviando...' : 'Completar cadastro'}
            </button>

            <button
              type="button"
              onClick={() => router.push('/')}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 bg-white text-slate-700 hover:bg-slate-50 transition"
            >
              Cancelar
            </button>
          </div>
        </form>

        <footer className="mt-4 text-xs text-slate-400">
          O link de convite é válido apenas uma vez. Ao completar o cadastro, você será redirecionado.
        </footer>
      </div>
    </main>
  );
}
