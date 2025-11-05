'use client'
import React, { useState } from 'react';

type Status =
  | null
  | 'loading'
  | 'success'
  | { type: 'error'; msg: string };

export default function Home() {
  const [form, setForm] = useState({ name: '', email: '', company: '', role: '', message: '' });
  const [status, setStatus] = useState<Status>(null);

  async function submit(e) {
    e.preventDefault();
    setStatus('loading');
    try {
      console.log("AQUI 1")
      const res = await fetch('/api/intentions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (res.ok) {
        setStatus('success');
        setForm({ name: '', email: '', company: '', role: '', message: '' });
        setTimeout(() => setStatus(null), 5000);
      } else {
        setStatus({ type: 'error', msg: data.error || 'Erro ao enviar' });
      }
    } catch (err) {
      setStatus({ type: 'error', msg: err.message || 'Erro de rede' });
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <section className="w-full max-w-2xl bg-white rounded-2xl shadow-lg p-6 md:p-10">
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-semibold text-slate-800">Formulário de Intenção</h1>
            <p className="text-sm text-slate-500 mt-1">Preencha seus dados e nos conte um pouco sobre sua intenção.</p>
          </div>
          <div className="hidden md:flex items-center gap-2 text-sm text-slate-400">
            <span className="px-3 py-1 bg-slate-100 rounded-full">Rápido</span>
            <span className="px-3 py-1 bg-slate-100 rounded-full">Seguro</span>
          </div>
        </div>

        <form 
        onSubmit={submit}
        className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="flex flex-col" htmlFor="name">
            <span className="text-sm text-slate-600 mb-1">Nome *</span>
            <input
              id="name"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="text-gray-700 rounded-md border border-slate-200 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-300 transition"
              placeholder="Seu nome"
            />
          </label>

          <label className="flex flex-col" htmlFor="email">
            <span className="text-sm text-slate-600 mb-1">E-mail *</span>
            <input
              id="email"
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="text-gray-700 rounded-md border border-slate-200 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-300 transition"
              placeholder="seu@exemplo.com"
            />
          </label>

          <label className="flex flex-col" htmlFor="company">
            <span className="text-sm text-slate-600 mb-1">Empresa</span>
            <input
              id="company"
              value={form.company}
              onChange={(e) => setForm({ ...form, company: e.target.value })}
              className="text-gray-700 rounded-md border border-slate-200 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-300 transition"
              placeholder="Nome da empresa"
            />
          </label>

          <label className="flex flex-col" htmlFor="role">
            <span className="text-sm text-slate-600 mb-1">Cargo</span>
            <input
              id="role"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              className="text-gray-700 rounded-md border border-slate-200 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-300 transition"
              placeholder="Seu cargo"
            />
          </label>

          <label className="flex flex-col md:col-span-2" htmlFor="message">
            <span className="text-sm text-slate-600 mb-1">Mensagem</span>
            <textarea
              id="message"
              rows={5}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              className="text-gray-700 rounded-md border border-slate-200 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-300 transition resize-none"
              placeholder="Conte brevemente sua intenção..."
            />
          </label>

          <div className="md:col-span-2 flex flex-col md:flex-row items-center justify-between gap-3">
            <div className="text-sm text-slate-500">{status === 'loading' ? 'Enviando...' : ''}</div>

            <div className="flex gap-3 w-full md:w-auto">
              <button
                type="submit"
                className="w-full md:w-auto inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 text-white px-4 py-2 font-medium shadow hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-300 transition"
              >
                Enviar intenção
              </button>

              <button
                type="button"
                onClick={() => setForm({ name: '', email: '', company: '', role: '', message: '' })}
                className="w-full md:w-auto inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2 bg-white text-slate-700 hover:bg-slate-50 transition"
              >
                Limpar
              </button>
            </div>
          </div>
        </form>

        <div className="mt-4">
          {status === 'success' && (
            <div className="rounded-md bg-emerald-50 border border-emerald-100 text-emerald-800 px-4 py-2 text-sm">Enviado com sucesso!</div>
          )}
          {status && typeof status === 'object' && status?.type === 'error' && (
            <div className="rounded-md bg-rose-50 border border-rose-100 text-rose-800 px-4 py-2 text-sm">{status.msg}</div>
          )}
        </div>

        <footer className="mt-6 text-xs text-slate-400">Ao enviar, você concorda com nossos termos.</footer>
      </section>
    </main>
  );
}
