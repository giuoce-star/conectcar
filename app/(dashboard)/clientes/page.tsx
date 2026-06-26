"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Phone, MessageCircle, UserPlus, X } from "lucide-react";

type Cliente = {
  id: string;
  nome: string;
  telefone: string;
  email?: string;
  cidade?: string;
  interesse?: string;
  observacoes?: string;
  criado_em: string;
};

export default function ClientesPage() {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ nome: "", telefone: "", email: "", cidade: "", interesse: "", observacoes: "" });

  const supabase = createClient();

  async function load() {
    const { data } = await supabase.from("clientes").select("*").order("criado_em", { ascending: false });
    setClientes(data ?? []);
  }

  useEffect(() => { load(); }, []);

  function set(field: string, value: string) {
    setForm(f => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await supabase.from("clientes").insert(form);
    setForm({ nome: "", telefone: "", email: "", cidade: "", interesse: "", observacoes: "" });
    setShowForm(false);
    setLoading(false);
    load();
  }

  return (
    <div className="p-4 md:p-8">
      <div className="flex items-center justify-between mb-8 gap-3">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: "#0D1B5E" }}>Clientes</h1>
          <p className="text-sm text-gray-400">{clientes.length} cadastrados</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm text-white hover:opacity-90 transition"
          style={{ background: "#C9A84C" }}
        >
          <UserPlus size={16} /> Novo Cliente
        </button>
      </div>

      {/* Modal form */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold" style={{ color: "#0D1B5E" }}>Novo Cliente</h2>
              <button onClick={() => setShowForm(false)}><X size={20} className="text-gray-400" /></button>
            </div>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              {[
                { label: "Nome completo", field: "nome", required: true, placeholder: "Ex: João Silva" },
                { label: "WhatsApp", field: "telefone", required: true, placeholder: "71999999999" },
                { label: "Email", field: "email", required: false, placeholder: "joao@email.com" },
                { label: "Cidade", field: "cidade", required: false, placeholder: "Salvador" },
                { label: "Interesse", field: "interesse", required: false, placeholder: "Ex: Gol 2020, até R$ 50k" },
              ].map(f => (
                <div key={f.field} className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-gray-500">{f.label}</label>
                  <input
                    required={f.required}
                    value={(form as Record<string, string>)[f.field]}
                    onChange={e => set(f.field, e.target.value)}
                    placeholder={f.placeholder}
                    className="border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0066FF]"
                  />
                </div>
              ))}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-gray-500">Observações / Preferências</label>
                <textarea
                  value={form.observacoes}
                  onChange={e => set("observacoes", e.target.value)}
                  placeholder="Ex: Procura SUV automático, cor escura, prefere baixa km. Tem urgência."
                  rows={3}
                  className="border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0066FF] resize-none"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="py-3 rounded-xl font-bold text-white mt-2"
                style={{ background: "#C9A84C" }}
              >
                {loading ? "Salvando..." : "Salvar"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Lista */}
      {!clientes.length ? (
        <div className="bg-white rounded-2xl p-16 text-center shadow-sm">
          <p className="text-gray-400 text-sm">Nenhum cliente cadastrado ainda.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm overflow-x-auto">
          <table className="w-full text-sm min-w-[640px]">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wide">Nome</th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wide">Telefone</th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wide">Cidade</th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wide">Interesse</th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wide">Observações</th>
                <th className="px-6 py-4"></th>
              </tr>
            </thead>
            <tbody>
              {clientes.map(c => (
                <tr key={c.id} className="border-b border-gray-50 hover:bg-gray-50 transition">
                  <td className="px-6 py-4 font-medium" style={{ color: "#0D1B5E" }}>{c.nome}</td>
                  <td className="px-6 py-4 text-gray-500">{c.telefone}</td>
                  <td className="px-6 py-4 text-gray-500">{c.cidade || "—"}</td>
                  <td className="px-6 py-4 text-gray-500 max-w-[180px] truncate">{c.interesse || "—"}</td>
                  <td className="px-6 py-4 text-gray-500 max-w-[220px] truncate" title={c.observacoes || ""}>{c.observacoes || "—"}</td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <a
                        href={`https://wa.me/55${c.telefone.replace(/\D/g, "")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-white"
                        style={{ background: "#25D366" }}
                      >
                        <MessageCircle size={13} /> WhatsApp
                      </a>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
