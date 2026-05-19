import { redirect } from "next/navigation";
import { MobileNav } from "@/components/mobile-nav";
import { Sidebar } from "@/components/sidebar";
import { getCurrentUser } from "@/lib/auth";

export async function AppShell({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen">
      <Sidebar userName={user.name} />
      <main className="mx-auto min-h-screen w-full max-w-7xl px-4 pb-28 pt-5 lg:ml-72 lg:px-8 lg:py-8">
        {children}
      </main>
      <MobileNav />
    </div>
  );
}
