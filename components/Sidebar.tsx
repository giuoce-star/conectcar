"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { LayoutDashboard, Car, Users, Handshake, Calculator, Settings, LogOut, Menu, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const nav = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/veiculos", label: "Veículos", icon: Car },
  { href: "/simulador", label: "Simulador", icon: Calculator },
  { href: "/clientes", label: "Clientes", icon: Users },
  { href: "/negociacoes", label: "Negociações", icon: Handshake },
  { href: "/configuracoes", label: "Configurações", icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
    return (
      <>
        {nav.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || (href !== "/" && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all"
              style={{
                background: active ? "#C9A84C" : "transparent",
                color: active ? "#0D1B5E" : "rgba(255,255,255,0.75)",
              }}
            >
              <Icon size={18} />
              {label}
            </Link>
          );
        })}
      </>
    );
  }

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col w-60 min-h-screen py-8 px-4 shrink-0" style={{ background: "#0D1B5E" }}>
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
        <nav className="flex flex-col gap-1 flex-1">
          <NavLinks />
        </nav>
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all mt-4"
          style={{ color: "rgba(255,255,255,0.5)" }}
        >
          <LogOut size={18} />
          Sair
        </button>
      </aside>

      {/* Mobile top bar */}
      <header className="flex md:hidden items-center justify-between px-4 py-3 sticky top-0 z-40" style={{ background: "#0D1B5E" }}>
        <div className="flex items-center gap-2">
          <img src="/logo-simbolo-branco.svg" alt="ConectCar" className="w-8 h-8" />
          <div className="text-lg font-bold text-white tracking-tight">
            Conect<span style={{ color: "#C9A84C" }}>Car</span>
          </div>
        </div>
        <button onClick={() => setOpen(true)} aria-label="Abrir menu" className="text-white p-1">
          <Menu size={26} />
        </button>
      </header>

      {/* Mobile drawer */}
      {open && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <aside className="relative flex flex-col w-64 max-w-[80%] min-h-screen py-6 px-4 ml-auto" style={{ background: "#0D1B5E" }}>
            <div className="flex items-center justify-between mb-8 px-2">
              <div className="flex items-center gap-2">
                <img src="/logo-simbolo-branco.svg" alt="ConectCar" className="w-9 h-9" />
                <div className="text-lg font-bold text-white tracking-tight">
                  Conect<span style={{ color: "#C9A84C" }}>Car</span>
                </div>
              </div>
              <button onClick={() => setOpen(false)} aria-label="Fechar menu" className="text-white/70 p-1">
                <X size={22} />
              </button>
            </div>
            <nav className="flex flex-col gap-1 flex-1">
              <NavLinks onNavigate={() => setOpen(false)} />
            </nav>
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium mt-4"
              style={{ color: "rgba(255,255,255,0.5)" }}
            >
              <LogOut size={18} />
              Sair
            </button>
          </aside>
        </div>
      )}
    </>
  );
}
