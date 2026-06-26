import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const SITE_URL = "https://conectcar-gestao.vercel.app";

function csvEscape(value: string) {
  const v = (value ?? "").replace(/"/g, '""');
  return `"${v}"`;
}

export async function GET() {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const { data: veiculos, error } = await supabase
    .from("veiculos")
    .select("*")
    .eq("status", "Disponível")
    .order("criado_em", { ascending: false });

  if (error) {
    return new Response(`Erro ao carregar veículos: ${error.message}`, { status: 500 });
  }

  const header = [
    "id",
    "title",
    "description",
    "availability",
    "condition",
    "price",
    "link",
    "image_link",
    "brand",
  ];

  const rows = (veiculos ?? []).map((v) => {
    const venda = Number(v.valor_venda) || 0;
    const condition = v.estado === "Novo" ? "new" : "used";

    const descricaoPartes = [
      v.cor && `Cor: ${v.cor}`,
      v.kilometragem != null && `${Number(v.kilometragem).toLocaleString("pt-BR")} km`,
      v.ar_condicionado ? "Ar condicionado" : null,
      v.completo ? "Completo" : null,
      v.bancos_material && `Bancos: ${v.bancos_material}${v.bancos_cor ? " " + v.bancos_cor : ""}`,
    ].filter(Boolean);

    const descricao = descricaoPartes.length
      ? `${v.modelo}. ${descricaoPartes.join(". ")}.`
      : `${v.modelo} disponível na ConectCar Veículos.`;

    return [
      csvEscape(v.id),
      csvEscape(v.modelo),
      csvEscape(descricao),
      csvEscape("in stock"),
      csvEscape(condition),
      csvEscape(`${venda.toFixed(2)} BRL`),
      csvEscape(SITE_URL),
      csvEscape(v.foto_url || ""),
      csvEscape("ConectCar"),
    ].join(",");
  });

  const csv = [header.join(","), ...rows].join("\n");

  return new Response(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=300",
    },
  });
}
