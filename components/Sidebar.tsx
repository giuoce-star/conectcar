"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, Car, Users, Handshake, Settings, LogOut } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const nav = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/veiculos", label: "Veículos", icon: Car },
  { href: "/clientes", label: "Clientes", icon: Users },
  { href: "/negociacoes", label: "Negociações", icon: Handshake },
  { href: "/configuracoes", label: "Configurações", icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <aside className="flex flex-col w-60 min-h-screen py-8 px-4" style={{ background: "#0D1B5E" }}>
      {/* Brand */}
      <div className="mb-10 px-2 flex items-center gap-3">
        <img src="/logo-simbolo-branco.svg" alt="ConectCar" className="w-11 h-11" />
        <div>
          <div className="text-xl font-bold text-white tracking-tight leading-none">
            Conect<span style={{ color: "#C9A84C" }}>Car</span>
          </div>
          <div className="text-[10px] mt-1 tracking-widest uppercase" style={{ color: "#C9A84C", opacity: 0.7 }}>
            Gestão
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex flex-col gap-1 flex-1">
        {nav.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || (href !== "/" && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all"
              style={{
                background: active ? "#C9A84C" : "transparent",
                color: active ? "#0D1B5E" : "rgba(255,255,255,0.75)",
              }}
              onMouseEnter={e => { if (!active) (e.currentTarget as HTMLElement).style.background = "rgba(0,102,255,0.15)"; }}
              onMouseLeave={e => { if (!active) (e.currentTarget as HTMLElement).style.background = "transparent"; }}
            >
              <Icon size={18} />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Logout */}
      <button
        onClick={handleLogout}
        className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all mt-4"
        style={{ color: "rgba(255,255,255,0.5)" }}
        onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = "white"; }}
        onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.5)"; }}
      >
        <LogOut size={18} />
        Sair
      </button>
    </aside>
  );
}
