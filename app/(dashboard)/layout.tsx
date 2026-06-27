import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Sidebar from "@/components/Sidebar";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  return (
    <div className="flex flex-col md:flex-row min-h-screen" style={{ background: "#F4F6FA" }}>
      <Sidebar />
      <main className="flex-1 overflow-auto min-w-0 flex flex-col">
        <div className="flex-1">{children}</div>
        <footer className="text-center text-[11px] text-gray-400 py-4 px-4">
          © 2026 ConectCar Veículos — Todos os direitos reservados. Uso proprietário, proibida a reprodução.
        </footer>
      </main>
    </div>
  );
}
