"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function ConfiguracoesPage() {
  const [email, setEmail] = useState("");
  const [newPass, setNewPass] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user?.email) setEmail(data.user.email);
    });
  }, []);

  async function handleUpdatePass(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password: newPass });
    setMsg(error ? "Erro ao atualizar senha." : "Senha atualizada com sucesso!");
    setNewPass("");
    setLoading(false);
  }

  return (
    <div className="p-8 max-w-lg">
      <h1 className="text-2xl font-bold mb-8" style={{ color: "#0D1B5E" }}>Configurações</h1>

      <div className="bg-white rounded-2xl p-6 shadow-sm flex flex-col gap-6">
        <div>
          <div className="text-xs font-bold uppercase tracking-wide text-gray-400 mb-1">Conta</div>
          <div className="text-sm text-gray-600">{email}</div>
        </div>

        <form onSubmit={handleUpdatePass} className="flex flex-col gap-4">
          <div className="text-xs font-bold uppercase tracking-wide text-gray-400">Alterar Senha</div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-gray-500">Nova senha</label>
            <input
              type="password"
              required
              minLength={6}
              value={newPass}
              onChange={e => setNewPass(e.target.value)}
              className="border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0066FF]"
              placeholder="Mínimo 6 caracteres"
            />
          </div>
          {msg && <p className={`text-xs ${msg.includes("Erro") ? "text-red-500" : "text-green-600"}`}>{msg}</p>}
          <button
            type="submit"
            disabled={loading}
            className="py-2.5 rounded-xl font-bold text-white text-sm hover:opacity-90 transition"
            style={{ background: "#0D1B5E" }}
          >
            {loading ? "Salvando..." : "Atualizar Senha"}
          </button>
        </form>
      </div>
    </div>
  );
}
