"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { X, Plus } from "lucide-react";

type Negociacao = {
  id: string;
  tipo: string;
  veiculo: string;
  cliente: string;
  valor: number;
  status: string;
  criado_em: string;
};

const tiposOptions = ["Venda", "Compra", "Intermediação"];
const statusOptions = ["Em andamento", "Concluída", "Cancelada"];

export default function NegociacoesPage() {
  const [negociacoes, setNegociacoes] = useState<Negociacao[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ tipo: "Venda", veiculo: "", cliente: "", valor: "", status: "Em andamento" });

  const supabase = createClient();

  async function load() {
    const { data } = await supabase.from("negociacoes").select("*").order("criado_em", { ascending: false });
    setNegociacoes(data ?? []);
  }

  useEffect(() => { load(); }, []);

  function set(field: string, value: string) {
    setForm(f => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await supabase.from("negociacoes").insert({ ...form, valor: Number(form.valor.replace(/\D/g, "")) / 100 });
    setForm({ tipo: "Venda", veiculo: "", cliente: "", valor: "", status: "Em andamento" });
    setShowForm(false);
    setLoading(false);
    load();
  }

  const statusColor: Record<string, { bg: string; color: string }> = {
    "Em andamento": { bg: "#fef9c3", color: "#ca8a04" },
    "Concluída": { bg: "#dcfce7", color: "#16a34a" },
    "Cancelada": { bg: "#fee2e2", color: "#dc2626" },
  };

  const tipoColor: Record<string, string> = {
    "Venda": "#0D1B5E",
    "Compra": "#0066FF",
    "Intermediação": "#C9A84C",
  };

  return (
    <div className="p-4 md:p-8">
      <div className="flex items-center justify-between mb-8 gap-3">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: "#0D1B5E" }}>Negociações</h1>
          <p className="text-sm text-gray-400">{negociacoes.length} registradas</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm text-white hover:opacity-90 transition"
          style={{ background: "#C9A84C" }}
        >
          <Plus size={16} /> Nova Negociação
        </button>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold" style={{ color: "#0D1B5E" }}>Nova Negociação</h2>
              <button onClick={() => setShowForm(false)}><X size={20} className="text-gray-400" /></button>
            </div>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <Field label="Tipo">
                <select value={form.tipo} onChange={e => set("tipo", e.target.value)} className={inp}>
                  {tiposOptions.map(o => <option key={o}>{o}</option>)}
                </select>
              </Field>
              <Field label="Veículo">
                <input required value={form.veiculo} onChange={e => set("veiculo", e.target.value)} className={inp} placeholder="Ex: Fiat Uno 2019" />
              </Field>
              <Field label="Cliente">
                <input required value={form.cliente} onChange={e => set("cliente", e.target.value)} className={inp} placeholder="Nome do cliente" />
              </Field>
              <Field label="Valor (R$)">
                <input value={form.valor} onChange={e => set("valor", e.target.value)} className={inp} placeholder="0,00" />
              </Field>
              <Field label="Status">
                <select value={form.status} onChange={e => set("status", e.target.value)} className={inp}>
                  {statusOptions.map(o => <option key={o}>{o}</option>)}
                </select>
              </Field>
              <button type="submit" disabled={loading} className="py-3 rounded-xl font-bold text-white mt-2" style={{ background: "#C9A84C" }}>
                {loading ? "Salvando..." : "Salvar"}
              </button>
            </form>
          </div>
        </div>
      )}

      {!negociacoes.length ? (
        <div className="bg-white rounded-2xl p-16 text-center shadow-sm">
          <p className="text-gray-400 text-sm">Nenhuma negociação registrada ainda.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wide">Tipo</th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wide">Veículo</th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wide">Cliente</th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wide">Valor</th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wide">Status</th>
              </tr>
            </thead>
            <tbody>
              {negociacoes.map(n => {
                const sc = statusColor[n.status] ?? { bg: "#f3f4f6", color: "#6b7280" };
                return (
                  <tr key={n.id} className="border-b border-gray-50 hover:bg-gray-50 transition">
                    <td className="px-6 py-4">
                      <span className="text-xs font-bold px-2 py-1 rounded-lg" style={{ background: tipoColor[n.tipo] + "15", color: tipoColor[n.tipo] }}>
                        {n.tipo}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-medium" style={{ color: "#0D1B5E" }}>{n.veiculo}</td>
                    <td className="px-6 py-4 text-gray-500">{n.cliente}</td>
                    <td className="px-6 py-4 font-semibold text-gray-700">
                      R$ {Number(n.valor).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-xs font-semibold px-2 py-1 rounded-lg" style={{ background: sc.bg, color: sc.color }}>
                        {n.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

const inp = "border border-gray-200 rounded-lg px-4 py-2.5 text-sm w-full focus:outline-none focus:ring-2 focus:ring-[#0066FF]";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-semibold text-gray-500">{label}</label>
      {children}
    </div>
  );
}
