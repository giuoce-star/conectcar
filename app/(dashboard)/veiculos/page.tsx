import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { differenceInDays } from "@/lib/utils";

export default async function VeiculosPage() {
  const supabase = await createClient();
  const [{ data: veiculos }, { data: manutencoes }] = await Promise.all([
    supabase.from("veiculos").select("*").order("criado_em", { ascending: false }),
    supabase.from("manutencoes").select("veiculo_id,valor"),
  ]);

  const manutPorVeiculo: Record<string, number> = {};
  manutencoes?.forEach(m => {
    manutPorVeiculo[m.veiculo_id] = (manutPorVeiculo[m.veiculo_id] || 0) + (Number(m.valor) || 0);
  });

  return (
    <div className="p-4 md:p-8">
      <div className="flex items-center justify-between mb-8 gap-3">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: "#0D1B5E" }}>Veículos</h1>
          <p className="text-sm text-gray-400">{veiculos?.length ?? 0} veículos cadastrados</p>
        </div>
        <Link
          href="/veiculos/novo"
          className="px-5 py-2.5 rounded-xl font-semibold text-sm text-white transition-all hover:opacity-90"
          style={{ background: "#C9A84C" }}
        >
          + Novo Veículo
        </Link>
      </div>

      {!veiculos?.length ? (
        <div className="bg-white rounded-2xl p-16 text-center shadow-sm">
          <p className="text-gray-400 text-sm">Nenhum veículo cadastrado ainda.</p>
          <Link href="/veiculos/novo" className="mt-4 inline-block text-sm font-semibold" style={{ color: "#C9A84C" }}>
            Cadastrar primeiro veículo →
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {veiculos.map(v => {
            const compra = Number(v.valor_compra) || 0;
            const venda = Number(v.valor_venda) || 0;
            const manut = manutPorVeiculo[v.id] || 0;
            const custoTotal = compra + manut;
            const lucro = venda - custoTotal;
            const lucroPerc = custoTotal > 0 ? ((lucro / custoTotal) * 100).toFixed(1) : "—";
            const diasCasa = differenceInDays(new Date(), new Date(v.data_entrada ?? v.criado_em));

            return (
              <Link key={v.id} href={`/veiculos/${v.id}`} className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col">
                {v.foto_url ? (
                  <img src={v.foto_url} alt={v.modelo} className="w-full h-44 object-cover" />
                ) : (
                  <div className="w-full h-44 flex items-center justify-center text-gray-200 text-5xl" style={{ background: "#F4F6FA" }}>
                    🚗
                  </div>
                )}
                <div className="p-5 flex flex-col gap-3 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-bold text-base" style={{ color: "#0D1B5E" }}>{v.modelo}</div>
                      <div className="text-xs text-gray-400">{v.cor} · {v.kilometragem?.toLocaleString("pt-BR")} km</div>
                    </div>
                    <StatusBadge status={v.status} />
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="bg-gray-50 rounded-lg p-2">
                      <div className="text-gray-400">Compra</div>
                      <div className="font-semibold text-gray-700">R$ {compra.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</div>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-2">
                      <div className="text-gray-400">Venda</div>
                      <div className="font-semibold text-gray-700">R$ {venda.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</div>
                    </div>
                    <div className="bg-green-50 rounded-lg p-2">
                      <div className="text-gray-400">Lucro</div>
                      <div className="font-semibold text-green-600">R$ {lucro.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</div>
                    </div>
                    <div className="bg-blue-50 rounded-lg p-2">
                      <div className="text-gray-400">Margem</div>
                      <div className="font-semibold" style={{ color: "#0066FF" }}>{lucroPerc}%</div>
                    </div>
                  </div>

                  {manut > 0 && (
                    <div className="text-xs text-gray-400 flex items-center gap-1">
                      🔧 Manutenção: <span className="font-semibold text-gray-600">R$ {manut.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</span>
                    </div>
                  )}

                  <div className="flex items-center justify-between text-xs text-gray-400 mt-auto pt-2 border-t border-gray-100">
                    <span>🕐 {diasCasa} dias no estoque</span>
                    <span>{v.documentacao ?? "Doc. pendente"}</span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { bg: string; color: string }> = {
    "Disponível": { bg: "#dcfce7", color: "#16a34a" },
    "Reservado": { bg: "#fef9c3", color: "#ca8a04" },
    "Vendido": { bg: "#fee2e2", color: "#dc2626" },
  };
  const s = map[status] ?? { bg: "#f3f4f6", color: "#6b7280" };
  return (
    <span className="text-xs font-semibold px-2 py-1 rounded-lg whitespace-nowrap" style={{ background: s.bg, color: s.color }}>
      {status}
    </span>
  );
}
