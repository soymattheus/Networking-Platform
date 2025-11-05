'use client'
// components/Dashboard.tsx
import { useEffect, useState } from 'react';

type DashboardData = {
  members_active: number;
  indications_month: number;
  thanks_month: number;
};

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const secret = process.env.NEXT_PUBLIC_ADMIN_SECRET || 'use_env';

  useEffect(() => {
    fetch('/api/dashboard/summary', {
      headers: { 'x-admin-secret': secret },
    })
      .then((r) => {
        if (!r.ok) throw new Error('Erro ao carregar dados');
        return r.json();
      })
      .then(setData)
      .catch((err) => setError(err.message));
  }, [secret]);

  if (error)
    return (
      <main className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
        <div className="text-red-600 bg-red-100 border border-red-200 rounded-lg px-4 py-3">
          {error}
        </div>
      </main>
    );

  if (!data)
    return (
      <main className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
        <p className="text-slate-600 animate-pulse">Carregando...</p>
      </main>
    );

  return (
    <main className="min-h-screen bg-slate-50 p-6 md:p-10">
      <section className="max-w-4xl mx-auto">
        <header className="mb-8 text-center">
          <h1 className="text-3xl md:text-4xl font-semibold text-slate-800 mb-2">
            Dashboard de Performance
          </h1>
          <p className="text-slate-500">
            Visão geral dos principais indicadores da plataforma
          </p>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 hover:shadow-md transition">
            <h2 className="text-sm font-medium text-slate-500 mb-1">
              Membros ativos
            </h2>
            <p className="text-3xl font-semibold text-indigo-600">
              {data.members_active}
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 hover:shadow-md transition">
            <h2 className="text-sm font-medium text-slate-500 mb-1">
              Indicações no mês
            </h2>
            <p className="text-3xl font-semibold text-emerald-600">
              {data.indications_month}
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 hover:shadow-md transition">
            <h2 className="text-sm font-medium text-slate-500 mb-1">
              “Obrigados” no mês
            </h2>
            <p className="text-3xl font-semibold text-amber-600">
              {data.thanks_month}
            </p>
          </div>
        </div>

        <footer className="mt-10 text-center text-xs text-slate-400">
          Atualizado automaticamente a cada carregamento.
        </footer>
      </section>
    </main>
  );
}
