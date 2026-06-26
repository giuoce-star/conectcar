"use client";
import { useState } from "react";
import { Calculator, Plus, Trash2, RotateCcw } from "lucide-react";

type Custo = { descricao: string; valor: number };

export default function SimuladorPage() {
  const [compraRaw, setCompraRaw] = useState("");
  const [vendaRaw, setVendaRaw] = useState("");
  const [custos, setCustos] = useState<Custo[]>([]);
  const [custoDesc, setCustoDesc] = useState("");
  const [custoValor, setCustoValor] = useState("");

  function formatMoney(raw: string) {
    const nums = raw.replace(/\D/g, "");
    return (Number(nums) / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2 });
  }
  function parse(raw: string) {
    return Number(raw.replace(/\D/g, "")) / 100 || 0;
  }

  const compra = parse(compraRaw);
  const venda = parse(vendaRaw);
  const totalCustos = custos.reduce((acc, c) => acc + c.valor, 0);
  const custoTotal = compra + totalCustos;
  const lucro = venda - custoTotal;
  const margem = custoTotal > 0 ? (lucro / custoTotal) * 100 : 0;

  function addCusto() {
    const valor = Number(custoValor.replace(/\D/g, "")) / 100 || 0;
    if (!custoDesc.trim() || valor <= 0) return;
    setCustos(c => [...c, { descricao: custoDesc.trim(), valor }]);
    setCustoDesc("");
    setCustoValor("");
  }
  function removeCusto(i: number) {
    setCustos(c => c.filter((_, idx) => idx !== i));
  }
  function resetar() {
    setCompraRaw(""); setVendaRaw(""); setCustos([]); setCustoDesc(""); setCustoValor("");
  }

  const fmt = (n: number) => `R$ ${n.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`;

  return (
    <div className="p-4 md:p-8 max-w-2xl">
      <div className="flex items-center justify-between mb-2 gap-3">
        <div className="flex items-center gap-2">
          <Calculator size={22} style={{ color: "#0D1B5E" }} />
          <h1 className="text-2xl font-bold" style={{ color: "#0D1B5E" }}>Simulador de Lucro</h1>
        </div>
        <button onClick={resetar} className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-gray-600 transition shrink-0">
          <RotateCcw size={15} /> Limpar
        </button>
      </div>
      <p className="text-sm text-gray-400 mb-6">Faça contas livremente — nada aqui é salvo no sistema.</p>

      {/* Valores */}
      <div className="bg-white rounded-2xl p-6 shadow-sm flex flex-col gap-4 mb-5">
        <div className="text-xs font-bold uppercase tracking-wide text-gray-400">Valores</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-gray-500">Valor de compra (R$)</label>
            <input value={compraRaw} onChange={e => setCompraRaw(formatMoney(e.target.value))} className={input} placeholder="0,00" inputMode="numeric" />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-gray-500">Valor de venda estimado (R$)</label>
            <input value={vendaRaw} onChange={e => setVendaRaw(formatMoney(e.target.value))} className={input} placeholder="0,00" inputMode="numeric" />
          </div>
        </div>
      </div>

      {/* Custos */}
      <div className="bg-white rounded-2xl p-6 shadow-sm flex flex-col gap-4 mb-5">
        <div className="text-xs font-bold uppercase tracking-wide text-gray-400">Custos extras</div>
        <p className="text-xs text-gray-400 -mt-2">Ex: manutenção, documentação, comissão, transporte.</p>

        {custos.length > 0 && (
          <div className="flex flex-col gap-2">
            {custos.map((c, i) => (
              <div key={i} className="flex items-center gap-3 bg-gray-50 rounded-lg px-3 py-2">
                <div className="flex-1 text-sm text-gray-700">{c.descricao}</div>
                <div className="text-sm font-semibold text-gray-600">{fmt(c.valor)}</div>
                <button onClick={() => removeCusto(i)} className="text-gray-300 hover:text-red-500 transition"><Trash2 size={16} /></button>
              </div>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_auto] gap-2 sm:items-end">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-gray-500">Descrição</label>
            <input value={custoDesc} onChange={e => setCustoDesc(e.target.value)} onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); addCusto(); } }} className={input} placeholder="Ex: Documentação" />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-gray-500">Valor (R$)</label>
            <input value={custoValor} onChange={e => setCustoValor(formatMoney(e.target.value))} onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); addCusto(); } }} className={input + " sm:w-32"} placeholder="0,00" inputMode="numeric" />
          </div>
          <button onClick={addCusto} className="flex items-center justify-center gap-1 px-4 py-2.5 rounded-lg text-sm font-semibold text-white transition hover:opacity-90" style={{ background: "#0D1B5E" }}>
            <Plus size={16} /> Add
          </button>
        </div>
      </div>

      {/* Resultado */}
      <div className="rounded-2xl p-6 shadow-sm" style={{ background: "#0D1B5E" }}>
        <div className="text-xs font-bold uppercase tracking-wide mb-4" style={{ color: "#C9A84C" }}>Resultado</div>
        <div className="grid grid-cols-2 gap-3 text-sm mb-4">
          <ResultBox label="Compra" value={fmt(compra)} />
          <ResultBox label="Custos extras" value={fmt(totalCustos)} />
          <ResultBox label="Custo total" value={fmt(custoTotal)} />
          <ResultBox label="Venda" value={fmt(venda)} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl p-4" style={{ background: lucro >= 0 ? "rgba(22,163,74,0.18)" : "rgba(220,38,38,0.2)" }}>
            <div className="text-xs" style={{ color: "rgba(255,255,255,0.7)" }}>Lucro estimado</div>
            <div className="text-xl font-bold" style={{ color: lucro >= 0 ? "#4ade80" : "#f87171" }}>{fmt(lucro)}</div>
          </div>
          <div className="rounded-xl p-4" style={{ background: "rgba(0,102,255,0.2)" }}>
            <div className="text-xs" style={{ color: "rgba(255,255,255,0.7)" }}>Margem</div>
            <div className="text-xl font-bold" style={{ color: "#60a5fa" }}>{custoTotal > 0 ? `${margem.toFixed(1)}%` : "—"}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

const input = "border border-gray-200 rounded-lg px-4 py-2.5 text-sm w-full focus:outline-none focus:ring-2 focus:ring-[#0066FF] transition";

function ResultBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl p-3" style={{ background: "rgba(255,255,255,0.07)" }}>
      <div className="text-xs" style={{ color: "rgba(255,255,255,0.6)" }}>{label}</div>
      <div className="font-bold text-white">{value}</div>
    </div>
  );
}
