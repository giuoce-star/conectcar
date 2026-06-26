import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Car, Users, TrendingUp, Clock } from "lucide-react";

export default async function DashboardPage() {
  const supabase = await createClient();

  const [{ count: totalVeiculos }, { count: totalClientes }, { data: veiculos }, { data: manutencoes }] = await Promise.all([
    supabase.from("veiculos").select("*", { count: "exact", head: true }),
    supabase.from("clientes").select("*", { count: "exact", head: true }),
    supabase.from("veiculos").select("id,valor_compra,valor_venda,status,criado_em").eq("status", "Disponível"),
    supabase.from("manutencoes").select("veiculo_id,valor"),
  ]);

  const disponiveis = veiculos?.length ?? 0;

  const manutPorVeiculo: Record<string, number> = {};
  manutencoes?.forEach(m => {
    manutPorVeiculo[m.veiculo_id] = (manutPorVeiculo[m.veiculo_id] || 0) + (Number(m.valor) || 0);
  });

  const lucroTotal = veiculos?.reduce((acc, v) => {
    const compra = Number(v.valor_compra) || 0;
    const venda = Number(v.valor_venda) || 0;
    const manut = manutPorVeiculo[v.id] || 0;
    return acc + (venda - compra - manut);
  }, 0) ?? 0;

  const today = new Date();
  const dayOfWeek = today.toLocaleDateString("pt-BR", { weekday: "long" });
  const dateStr = today.toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" });

  return (
    <div className="p-4 md:p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold" style={{ color: "#0D1B5E" }}>Dashboard</h1>
        <p className="text-sm text-gray-400 capitalize">{dayOfWeek}, {dateStr}</p>
      </div>

      {/* Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-10">
        <StatCard
          href="/veiculos"
          icon={<Car size={22} />}
          label="Veículos no estoque"
          value={String(totalVeiculos ?? 0)}
          sub="cadastrados"
          color="#0D1B5E"
        />
        <StatCard
          href="/clientes"
          icon={<Users size={22} />}
          label="Clientes"
          value={String(totalClientes ?? 0)}
          sub="cadastrados"
          color="#0066FF"
        />
        <StatCard
          href="/veiculos"
          icon={<Clock size={22} />}
          label="Disponíveis"
          value={String(disponiveis)}
          sub="prontos para venda"
          color="#C9A84C"
        />
        <StatCard
          href="/negociacoes"
          icon={<TrendingUp size={22} />}
          label="Lucro potencial"
          value={`R$ ${lucroTotal.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`}
          sub="em estoque disponível"
          color="#0D1B5E"
        />
      </div>

      {/* Quick actions */}
      <div className="flex gap-4 flex-wrap">
        <Link
          href="/veiculos/novo"
          className="px-6 py-3 rounded-xl font-semibold text-sm text-white transition-all hover:opacity-90"
          style={{ background: "#C9A84C" }}
        >
          + Novo Veículo
        </Link>
        <Link
          href="/clientes"
          className="px-6 py-3 rounded-xl font-semibold text-sm transition-all hover:opacity-90"
          style={{ background: "#0D1B5E", color: "white" }}
        >
          + Novo Cliente
        </Link>
        <Link
          href="/negociacoes"
          className="px-6 py-3 rounded-xl font-semibold text-sm transition-all hover:opacity-90"
          style={{ background: "#0066FF", color: "white" }}
        >
          + Nova Negociação
        </Link>
      </div>
    </div>
  );
}

function StatCard({ href, icon, label, value, sub, color }: {
  href: string; icon: React.ReactNode; label: string; value: string; sub: string; color: string;
}) {
  return (
    <Link href={href} className="bg-white rounded-2xl p-6 shadow-sm flex flex-col gap-3 hover:shadow-md transition-all">
      <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: color + "15", color }}>
        {icon}
      </div>
      <div>
        <div className="text-2xl font-bold" style={{ color: "#0D1B5E" }}>{value}</div>
        <div className="text-xs text-gray-400">{sub}</div>
      </div>
      <div className="text-sm font-medium text-gray-500">{label}</div>
    </Link>
  );
}
