"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { differenceInDays } from "@/lib/utils";

type Veiculo = {
  id: string;
  modelo: string;
  cor?: string;
  kilometragem?: number;
  valor_compra?: number;
  valor_venda?: number;
  status?: string;
  estado?: string;
  documentacao?: string;
  ar_condicionado?: boolean;
  bancos_material?: string;
  bancos_cor?: string;
  completo?: boolean;
  foto_url?: string;
  data_entrada?: string;
  criado_em: string;
};

type Manutencao = { id: string; descricao: string; valor: number };

const statusOptions = ["Disponível", "Reservado", "Vendido"];

export default function VeiculoDetalhePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const supabase = createClient();

  const [veiculo, setVeiculo] = useState<Veiculo | null>(null);
  const [manutencoes, setManutencoes] = useState<Manutencao[]>([]);
  const [loading, setLoading] = useState(true);
  const [manutDesc, setManutDesc] = useState("");
  const [manutValor, setManutValor] = useState("");

  async function load() {
    const [{ data: v }, { data: m }] = await Promise.all([
      supabase.from("veiculos").select("*").eq("id", id).single(),
      supabase.from("manutencoes").select("id,descricao,valor").eq("veiculo_id", id).order("criado_em"),
    ]);
    setVeiculo(v);
    setManutencoes(m ?? []);
    setLoading(false);
  }

  useEffect(() => { load(); }, [id]);

  function formatMoney(raw: string) {
    const nums = raw.replace(/\D/g, "");
    return (Number(nums) / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2 });
  }

  async function addManutencao() {
    const valor = Number(manutValor.replace(/\D/g, "")) / 100 || 0;
    if (!manutDesc.trim() || valor <= 0) return;
    const { data } = await supabase.from("manutencoes")
      .insert({ veiculo_id: id, descricao: manutDesc.trim(), valor })
      .select("id,descricao,valor").single();
    if (data) setManutencoes(m => [...m, data]);
    setManutDesc("");
    setManutValor("");
  }

  async function removeManutencao(mid: string) {
    await supabase.from("manutencoes").delete().eq("id", mid);
    setManutencoes(m => m.filter(x => x.id !== mid));
  }

  async function updateStatus(status: string) {
    await supabase.from("veiculos").update({ status }).eq("id", id);
    setVeiculo(v => v ? { ...v, status } : v);
  }

  async function excluir() {
    if (!confirm("Tem certeza que deseja excluir este veículo? Esta ação não pode ser desfeita.")) return;
    await supabase.from("veiculos").delete().eq("id", id);
    router.push("/veiculos");
    router.refresh();
  }

  if (loading) return <div className="p-8 text-gray-400 text-sm">Carregando...</div>;
  if (!veiculo) return <div className="p-8 text-gray-400 text-sm">Veículo não encontrado.</div>;

  const compra = Number(veiculo.valor_compra) || 0;
  const venda = Number(veiculo.valor_venda) || 0;
  const totalManut = manutencoes.reduce((acc, m) => acc + (Number(m.valor) || 0), 0);
  const custoTotal = compra + totalManut;
  const lucro = venda - custoTotal;
  const lucroPerc = custoTotal > 0 ? ((lucro / custoTotal) * 100).toFixed(1) : "—";
  const diasCasa = differenceInDays(new Date(), new Date(veiculo.data_entrada ?? veiculo.criado_em));

  return (
    <div className="p-4 md:p-8 max-w-3xl">
      <Link href="/veiculos" className="flex items-center gap-2 text-sm text-gray-400 hover:text-gray-600 mb-6">
        <ArrowLeft size={16} /> Voltar
      </Link>

      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: "#0D1B5E" }}>{veiculo.modelo}</h1>
          <p className="text-sm text-gray-400">{veiculo.cor} · {veiculo.kilometragem?.toLocaleString("pt-BR")} km · 🕐 {diasCasa} dias no estoque</p>
        </div>
        <select
          value={veiculo.status}
          onChange={e => updateStatus(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#0066FF]"
          style={{ color: "#0D1B5E" }}
        >
          {statusOptions.map(o => <option key={o}>{o}</option>)}
        </select>
      </div>

      {/* Foto */}
      {veiculo.foto_url ? (
        <img src={veiculo.foto_url} alt={veiculo.modelo} className="w-full h-64 object-cover rounded-2xl mb-6" />
      ) : (
        <div className="w-full h-64 flex items-center justify-center text-gray-200 text-6xl rounded-2xl mb-6" style={{ background: "#F4F6FA" }}>🚗</div>
      )}

      {/* Financeiro */}
      <div className="bg-white rounded-2xl p-6 shadow-sm mb-6">
        <div className="text-xs font-bold uppercase tracking-wide text-gray-400 mb-4">Financeiro</div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
          <Box label="Compra" value={`R$ ${compra.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`} />
          <Box label="Manutenção" value={`R$ ${totalManut.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`} />
          <Box label="Custo total" value={`R$ ${custoTotal.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`} />
          <Box label="Venda" value={`R$ ${venda.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`} />
          <Box label="Lucro real" value={`R$ ${lucro.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`} color={lucro >= 0 ? "#16a34a" : "#dc2626"} bg={lucro >= 0 ? "#dcfce7" : "#fee2e2"} />
          <Box label="Margem" value={`${lucroPerc}%`} color="#0066FF" bg="#eff6ff" />
        </div>
      </div>

      {/* Características */}
      <div className="bg-white rounded-2xl p-6 shadow-sm mb-6">
        <div className="text-xs font-bold uppercase tracking-wide text-gray-400 mb-4">Características</div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-3 gap-x-6 text-sm">
          <Info label="Estado" value={veiculo.estado} />
          <Info label="Documentação" value={veiculo.documentacao} />
          <Info label="Ar condicionado" value={veiculo.ar_condicionado ? "Sim" : "Não"} />
          <Info label="Bancos" value={[veiculo.bancos_material, veiculo.bancos_cor].filter(Boolean).join(" · ") || "—"} />
          <Info label="Completo" value={veiculo.completo ? "Sim" : "Não"} />
          <Info label="Data de entrada" value={veiculo.data_entrada ? new Date(veiculo.data_entrada).toLocaleDateString("pt-BR") : "—"} />
        </div>
      </div>

      {/* Manutenções */}
      <div className="bg-white rounded-2xl p-6 shadow-sm mb-6">
        <div className="text-xs font-bold uppercase tracking-wide text-gray-400 mb-4">Manutenções / Reparos</div>

        {manutencoes.length > 0 ? (
          <div className="flex flex-col gap-2 mb-4">
            {manutencoes.map(m => (
              <div key={m.id} className="flex items-center gap-3 bg-gray-50 rounded-lg px-3 py-2">
                <div className="flex-1 text-sm text-gray-700">{m.descricao}</div>
                <div className="text-sm font-semibold text-gray-600">R$ {Number(m.valor).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</div>
                <button onClick={() => removeManutencao(m.id)} className="text-gray-300 hover:text-red-500 transition"><Trash2 size={16} /></button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-400 mb-4">Nenhuma manutenção registrada.</p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_auto] gap-2 sm:items-end">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-gray-500">Descrição do serviço</label>
            <input value={manutDesc} onChange={e => setManutDesc(e.target.value)} onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); addManutencao(); } }} className={input} placeholder="Ex: Reparo no ar condicionado" />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-gray-500">Valor (R$)</label>
            <input value={manutValor} onChange={e => setManutValor(formatMoney(e.target.value))} onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); addManutencao(); } }} className={input + " sm:w-32"} placeholder="0,00" />
          </div>
          <button onClick={addManutencao} className="flex items-center justify-center gap-1 px-4 py-2.5 rounded-lg text-sm font-semibold text-white transition hover:opacity-90" style={{ background: "#0D1B5E" }}>
            <Plus size={16} /> Add
          </button>
        </div>
      </div>

      <button onClick={excluir} className="flex items-center gap-2 text-sm text-red-500 hover:text-red-600 transition">
        <Trash2 size={16} /> Excluir veículo
      </button>
    </div>
  );
}

const input = "border border-gray-200 rounded-lg px-4 py-2.5 text-sm w-full focus:outline-none focus:ring-2 focus:ring-[#0066FF] transition";

function Box({ label, value, color, bg }: { label: string; value: string; color?: string; bg?: string }) {
  return (
    <div className="rounded-xl p-3" style={{ background: bg ?? "#f9fafb" }}>
      <div className="text-xs text-gray-400">{label}</div>
      <div className="font-bold" style={{ color: color ?? "#374151" }}>{value}</div>
    </div>
  );
}

function Info({ label, value }: { label: string; value?: string }) {
  return (
    <div>
      <div className="text-xs text-gray-400">{label}</div>
      <div className="text-gray-700">{value || "—"}</div>
    </div>
  );
}
