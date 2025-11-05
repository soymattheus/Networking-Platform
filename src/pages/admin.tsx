'use client'
import { useEffect, useState } from 'react';

type Intent = {
  id: string;
  name: string;
  email: string;
  status: 'pending' | 'approved' | 'rejected' | string;
  company?: string;
  role?: string;
  message?: string;
  createdAt?: string;
};

export default function Admin() {
  const [ints, setInts] = useState<Intent[]>([]);
  const [loading, setLoading] = useState(false);
  const [actionId, setActionId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // NOTE: NEXT_PUBLIC_... fica exposto no cliente — bom pra dev, não pra produção sensível
  const secret = process.env.NEXT_PUBLIC_ADMIN_SECRET ?? 'use_env';

  useEffect(() => {
    fetchList();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function fetchList() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/intentions', {
        headers: { 'x-admin-secret': secret },
      });
      if (!res.ok) throw new Error(`Erro ${res.status}`);
      const data = await res.json();
      setInts(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar');
    } finally {
      setLoading(false);
    }
  }

  async function decide(id: string, decision: 'approve' | 'reject') {
    const confirmReject =
      decision === 'reject' ? confirm('Tem certeza que deseja recusar?') : true;
    if (!confirmReject) return;

    setActionId(id);
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/${id}/decision`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-secret': secret,
        },
        body: JSON.stringify({ decision }),
      });

      // Tentar ler a resposta, mesmo que não seja ok
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        const msg = (data && data.error) || `Erro ${res.status}`;
        throw new Error(msg);
      }

      // Atualiza lista após decisão
      await fetchList();

      if (data?.inviteLink) {
        // simula exibição de link
        setNotice(`Invite link (simulado): ${data.inviteLink}`);
      } else {
        setNotice(decision === 'approve' ? 'Aprovado com sucesso' : 'Recusado');
      }

      // limpa message de notice após 15s
      setTimeout(() => setNotice(null), 15000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao processar decisão');
      // limpa erro depois de alguns segundos (opcional)
      setTimeout(() => setError(null), 5000);
    } finally {
      setActionId(null);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 p-6 md:p-10">
      <section className="max-w-4xl mx-auto">
        <header className="mb-6">
          <h1 className="text-2xl md:text-3xl font-semibold text-slate-800">
            Área Administrativa
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Variável de ambiente <code className="rounded px-1 bg-slate-100">NEXT_PUBLIC_ADMIN_SECRET</code> protege a API (em dev exponha como variável pública para uso no cliente).
          </p>
        </header>

        {error && (
          <div className="mb-4 rounded-md bg-rose-50 border border-rose-100 text-rose-800 px-4 py-2 text-sm">
            {error}
          </div>
        )}

        {notice && (
          <div className="mb-4 rounded-md bg-emerald-50 border border-emerald-100 text-emerald-800 px-4 py-2 text-sm">
            {notice}
          </div>
        )}

        <div className="mb-4 flex items-center justify-between gap-4">
          <div className="text-sm text-slate-600">
            {loading ? 'Carregando intenções...' : `Total: ${ints.length}`}
          </div>
          <div>
            <button
              onClick={fetchList}
              className="inline-flex items-center gap-2 rounded-md border border-slate-200 px-3 py-1.5 bg-white text-slate-700 text-sm hover:bg-slate-50 transition"
            >
              Atualizar
            </button>
          </div>
        </div>

        <ul className="space-y-4">
          {ints.length === 0 && !loading ? (
            <li className="rounded-md bg-white p-4 border border-slate-100 text-slate-500">
              Nenhuma intenção encontrada
            </li>
          ) : (
            ints.map((i) => (
              <li
                key={i.id}
                className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm hover:shadow-md transition"
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <div className="flex items-baseline gap-3">
                      <strong className="text-slate-800">{i.name}</strong>
                      <span className="text-xs text-slate-500">{i.email}</span>
                      {i.company && (
                        <span className="text-xs text-slate-400">— {i.company}</span>
                      )}
                    </div>
                    <div className="text-sm text-slate-500 mt-1">{i.role}</div>
                  </div>

                  <div className="flex items-center gap-3">
                    <StatusBadge status={i.status} />
                    <div className="flex gap-2">
                      <button
                        onClick={() => decide(i.id, 'approve')}
                        disabled={actionId === i.id || i.status === 'approved'}
                        className={`inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium transition
                          ${i.status === 'approved' ? 'bg-emerald-100 text-emerald-700 border border-emerald-100' : 'bg-emerald-600 text-white hover:bg-emerald-700'}
                          ${actionId === i.id ? 'opacity-60 pointer-events-none' : ''}`}
                      >
                        Aprovar
                      </button>

                      <button
                        onClick={() => decide(i.id, 'reject')}
                        disabled={actionId === i.id || i.status === 'rejected'}
                        className={`inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium transition
                          ${i.status === 'rejected' ? 'bg-rose-100 text-rose-700 border border-rose-100' : 'bg-rose-600 text-white hover:bg-rose-700'}
                          ${actionId === i.id ? 'opacity-60 pointer-events-none' : ''}`}
                      >
                        Recusar
                      </button>
                    </div>
                  </div>
                </div>

                {i.message && (
                  <div className="mt-3 text-sm text-slate-600 whitespace-pre-wrap">
                    {i.message}
                  </div>
                )}

                <div className="mt-3 text-xs text-slate-400">
                  {i.createdAt ? new Date(i.createdAt).toLocaleString() : null}
                </div>
              </li>
            ))
          )}
        </ul>
      </section>
    </main>
  );
}

/* pequeno componente para badge de status */
function StatusBadge({ status }: { status: string }) {
  const map = {
    pending: 'bg-yellow-100 text-yellow-800 border-yellow-100',
    approved: 'bg-emerald-100 text-emerald-800 border-emerald-100',
    rejected: 'bg-rose-100 text-rose-800 border-rose-100',
  } as Record<string, string>;

  const classes = map[status] ?? 'bg-slate-100 text-slate-700 border-slate-100';

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-2 py-0.5 text-xs font-medium border ${classes}`}
      aria-label={`Status: ${status}`}
    >
      {status}
    </span>
  );
}
