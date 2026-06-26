"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import Link from "next/link";

type Manutencao = { descricao: string; valor: number };

const statusOptions = ["Disponível", "Reservado", "Vendido"];
const docOptions = ["Pendente", "Em processo", "OK"];
const estadoOptions = ["Novo", "Seminovo", "Usado"];
const bancosMatOptions = ["Couro", "Tecido", "Sintético", "Bancos esportivos"];

export default function NovoVeiculoPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fotoFile, setFotoFile] = useState<File | null>(null);
  const [fotoPreview, setFotoPreview] = useState<string>("");

  const [manutencoes, setManutencoes] = useState<Manutencao[]>([]);
  const [manutDesc, setManutDesc] = useState("");
  const [manutValor, setManutValor] = useState("");

  function addManutencao() {
    const valor = Number(manutValor.replace(/\D/g, "")) / 100 || 0;
    if (!manutDesc.trim() || valor <= 0) return;
    setManutencoes(m => [...m, { descricao: manutDesc.trim(), valor }]);
    setManutDesc("");
    setManutValor("");
  }

  function removeManutencao(i: number) {
    setManutencoes(m => m.filter((_, idx) => idx !== i));
  }

  const [form, setForm] = useState({
    modelo: "",
    cor: "",
    data_entrada: new Date().toISOString().slice(0, 10),
    kilometragem: "",
    valor_compra: "",
    valor_venda: "",
    status: "Disponível",
    estado: "Seminovo",
    documentacao: "Pendente",
    ar_condicionado: false,
    bancos_material: "Tecido",
    bancos_cor: "",
    completo: false,
  });

  function set(field: string, value: string | boolean) {
    setForm(f => ({ ...f, [field]: value }));
  }

  const compra = Number(form.valor_compra.replace(/\D/g, "")) / 100 || 0;
  const venda = Number(form.valor_venda.replace(/\D/g, "")) / 100 || 0;
  const totalManutencao = manutencoes.reduce((acc, m) => acc + m.valor, 0);
  const custoTotal = compra + totalManutencao;
  const lucro = venda - custoTotal;
  const lucroPerc = custoTotal > 0 ? ((lucro / custoTotal) * 100).toFixed(1) : "—";

  function handleFoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      setFotoFile(file);
      setFotoPreview(URL.createObjectURL(file));
    }
  }

  function formatMoney(raw: string) {
    const nums = raw.replace(/\D/g, "");
    const val = (Number(nums) / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2 });
    return val;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const supabase = createClient();

    let foto_url = "";
    if (fotoFile) {
      const ext = fotoFile.name.split(".").pop();
      const path = `veiculos/${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage.from("fotos").upload(path, fotoFile, { upsert: true });
      if (upErr) { setError("Erro ao enviar foto."); setLoading(false); return; }
      const { data } = supabase.storage.from("fotos").getPublicUrl(path);
      foto_url = data.publicUrl;
    }

    const { data: novoVeiculo, error: dbErr } = await supabase.from("veiculos").insert({
      modelo: form.modelo,
      cor: form.cor,
      data_entrada: form.data_entrada || null,
      kilometragem: Number(form.kilometragem) || 0,
      valor_compra: compra,
      valor_venda: venda,
      status: form.status,
      estado: form.estado,
      documentacao: form.documentacao,
      ar_condicionado: form.ar_condicionado,
      bancos_material: form.bancos_material,
      bancos_cor: form.bancos_cor,
      completo: form.completo,
      foto_url,
    }).select("id").single();

    if (dbErr || !novoVeiculo) { setError("Erro ao salvar veículo."); setLoading(false); return; }

    if (manutencoes.length > 0) {
      const { error: manutErr } = await supabase.from("manutencoes").insert(
        manutencoes.map(m => ({ veiculo_id: novoVeiculo.id, descricao: m.descricao, valor: m.valor }))
      );
      if (manutErr) { setError("Veículo salvo, mas houve erro ao salvar manutenções."); setLoading(false); return; }
    }

    router.push("/veiculos");
    router.refresh();
  }

  return (
    <div className="p-4 md:p-8 max-w-2xl">
      <Link href="/veiculos" className="flex items-center gap-2 text-sm text-gray-400 hover:text-gray-600 mb-6">
        <ArrowLeft size={16} /> Voltar
      </Link>
      <h1 className="text-2xl font-bold mb-8" style={{ color: "#0D1B5E" }}>Novo Veículo</h1>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        {/* Foto */}
        <div className="bg-white rounded-2xl p-6 shadow-sm flex flex-col gap-4">
          <Label>Foto do Veículo</Label>
          <label className="cursor-pointer">
            {fotoPreview ? (
              <img src={fotoPreview} className="w-full h-52 object-cover rounded-xl" alt="preview" />
            ) : (
              <div className="w-full h-52 rounded-xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center gap-2 text-gray-300 hover:border-[#C9A84C] transition-all">
                <span className="text-4xl">🚗</span>
                <span className="text-sm">Clique para adicionar foto</span>
              </div>
            )}
            <input type="file" accept="image/*" className="hidden" onChange={handleFoto} />
          </label>
        </div>

        {/* Informações gerais */}
        <div className="bg-white rounded-2xl p-6 shadow-sm flex flex-col gap-4">
          <Label>Informações Gerais</Label>
          <Field label="Modelo (ex: HB20 2022)">
            <input required value={form.modelo} onChange={e => set("modelo", e.target.value)} className={input} placeholder="Ex: Chevrolet Onix 2023" />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Estado">
              <Select value={form.estado} onChange={v => set("estado", v)} options={estadoOptions} />
            </Field>
            <Field label="Status">
              <Select value={form.status} onChange={v => set("status", v)} options={statusOptions} />
            </Field>
            <Field label="Cor">
              <input value={form.cor} onChange={e => set("cor", e.target.value)} className={input} placeholder="Ex: Branco Polar" />
            </Field>
            <Field label="Kilometragem">
              <input type="number" value={form.kilometragem} onChange={e => set("kilometragem", e.target.value)} className={input} placeholder="Ex: 35000" />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Data de entrada na loja">
              <input type="date" value={form.data_entrada} onChange={e => set("data_entrada", e.target.value)} className={input} />
            </Field>
            <Field label="Documentação">
              <Select value={form.documentacao} onChange={v => set("documentacao", v)} options={docOptions} />
            </Field>
          </div>
        </div>

        {/* Valores */}
        <div className="bg-white rounded-2xl p-6 shadow-sm flex flex-col gap-4">
          <Label>Valores</Label>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Valor de Compra (R$)">
              <input
                value={form.valor_compra}
                onChange={e => set("valor_compra", formatMoney(e.target.value))}
                className={input}
                placeholder="0,00"
              />
            </Field>
            <Field label="Valor de Venda (R$)">
              <input
                value={form.valor_venda}
                onChange={e => set("valor_venda", formatMoney(e.target.value))}
                className={input}
                placeholder="0,00"
              />
            </Field>
          </div>
          {compra > 0 && venda > 0 && (
            <>
              {totalManutencao > 0 && (
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="rounded-xl p-3 bg-gray-50">
                    <div className="text-xs text-gray-400">Manutenção</div>
                    <div className="font-bold text-gray-600">
                      R$ {totalManutencao.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                    </div>
                  </div>
                  <div className="rounded-xl p-3 bg-gray-50">
                    <div className="text-xs text-gray-400">Custo total (compra + manut.)</div>
                    <div className="font-bold text-gray-600">
                      R$ {custoTotal.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                    </div>
                  </div>
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-xl p-3 text-sm" style={{ background: lucro >= 0 ? "#dcfce7" : "#fee2e2" }}>
                  <div className="text-xs text-gray-400">Lucro real</div>
                  <div className="font-bold" style={{ color: lucro >= 0 ? "#16a34a" : "#dc2626" }}>
                    R$ {lucro.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                  </div>
                </div>
                <div className="rounded-xl p-3 text-sm bg-blue-50">
                  <div className="text-xs text-gray-400">Margem</div>
                  <div className="font-bold" style={{ color: "#0066FF" }}>{lucroPerc}%</div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Manutenções */}
        <div className="bg-white rounded-2xl p-6 shadow-sm flex flex-col gap-4">
          <Label>Manutenções / Reparos</Label>
          <p className="text-xs text-gray-400 -mt-2">Ex: Reparo no ar condicionado, troca de pneus. O custo entra no cálculo do lucro.</p>

          {manutencoes.length > 0 && (
            <div className="flex flex-col gap-2">
              {manutencoes.map((m, i) => (
                <div key={i} className="flex items-center gap-3 bg-gray-50 rounded-lg px-3 py-2">
                  <div className="flex-1">
                    <div className="text-sm text-gray-700">{m.descricao}</div>
                  </div>
                  <div className="text-sm font-semibold text-gray-600">
                    R$ {m.valor.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                  </div>
                  <button type="button" onClick={() => removeManutencao(i)} className="text-gray-300 hover:text-red-500 transition">
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_auto] gap-2 sm:items-end">
            <Field label="Descrição do serviço">
              <input
                value={manutDesc}
                onChange={e => setManutDesc(e.target.value)}
                onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); addManutencao(); } }}
                className={input}
                placeholder="Ex: Reparo no ar condicionado"
              />
            </Field>
            <Field label="Valor (R$)">
              <input
                value={manutValor}
                onChange={e => setManutValor(formatMoney(e.target.value))}
                onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); addManutencao(); } }}
                className={input + " sm:w-32"}
                placeholder="0,00"
              />
            </Field>
            <button
              type="button"
              onClick={addManutencao}
              className="flex items-center justify-center gap-1 px-4 py-2.5 rounded-lg text-sm font-semibold text-white transition hover:opacity-90"
              style={{ background: "#0D1B5E" }}
            >
              <Plus size={16} /> Add
            </button>
          </div>
        </div>

        {/* Características */}
        <div className="bg-white rounded-2xl p-6 shadow-sm flex flex-col gap-4">
          <Label>Características</Label>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Material dos Bancos">
              <Select value={form.bancos_material} onChange={v => set("bancos_material", v)} options={bancosMatOptions} />
            </Field>
            <Field label="Cor dos Bancos">
              <input value={form.bancos_cor} onChange={e => set("bancos_cor", e.target.value)} className={input} placeholder="Ex: Preto" />
            </Field>
          </div>
          <div className="flex gap-6">
            <Checkbox label="Ar condicionado" checked={form.ar_condicionado} onChange={v => set("ar_condicionado", v)} />
            <Checkbox label="É completo?" checked={form.completo} onChange={v => set("completo", v)} />
          </div>
        </div>

        {error && <p className="text-red-500 text-sm text-center">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="py-3 rounded-xl font-bold text-white transition-all hover:opacity-90"
          style={{ background: loading ? "#aaa" : "#C9A84C" }}
        >
          {loading ? "Salvando..." : "Salvar Veículo"}
        </button>
      </form>
    </div>
  );
}

const input = "border border-gray-200 rounded-lg px-4 py-2.5 text-sm w-full focus:outline-none focus:ring-2 focus:ring-[#0066FF] transition";

function Label({ children }: { children: React.ReactNode }) {
  return <div className="text-xs font-bold uppercase tracking-wide text-gray-400">{children}</div>;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-semibold text-gray-500">{label}</label>
      {children}
    </div>
  );
}

function Select({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: string[] }) {
  return (
    <select value={value} onChange={e => onChange(e.target.value)} className={input}>
      {options.map(o => <option key={o}>{o}</option>)}
    </select>
  );
}

function Checkbox({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-center gap-2 cursor-pointer text-sm text-gray-600">
      <input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} className="w-4 h-4 accent-[#C9A84C]" />
      {label}
    </label>
  );
}
