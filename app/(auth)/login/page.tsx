import { redirect } from "next/navigation";
import { LoginPanel } from "@/components/login-panel";
import { getCurrentUser } from "@/lib/auth";

export default async function LoginPage() {
  const user = await getCurrentUser();

  if (user) {
    redirect("/scout");
  }

  return (
    <main className="grid min-h-screen place-items-center px-5 py-12">
      <div className="grid w-full max-w-6xl gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <section className="content-center">
          <p className="text-xs font-black uppercase tracking-[0.3em] text-auction-gold">
            Demo auth
          </p>
          <h1 className="mt-4 font-display text-5xl font-black leading-none text-white md:text-7xl">
            Own the auction room.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-white/62">
            Sign in to keep your board, submit real database-backed Bid/Pass decisions, and build a
            target list from crowd sentiment.
          </p>
          <div className="mt-8 grid max-w-xl grid-cols-3 gap-3">
            {["120 players", "Persisted votes", "Live market"].map((item) => (
              <div key={item} className="rounded-lg border border-white/10 bg-white/6 p-4 text-sm font-black text-white">
                {item}
              </div>
            ))}
          </div>
        </section>
        <LoginPanel />
      </div>
    </main>
  );
}
