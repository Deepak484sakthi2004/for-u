"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: "📊" },
  { href: "/habits", label: "Habits", icon: "✅" },
  { href: "/logs", label: "Logs", icon: "📝" },
  { href: "/notes", label: "Notes", icon: "📒" },
  { href: "/todos", label: "Todos", icon: "📋" },
  { href: "/goals", label: "Goals", icon: "🎯" },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();

  return (
    <aside className="fixed left-0 top-0 h-full w-[240px] bg-[#0f0f0f] border-r border-white/10 flex flex-col z-50">
      <div className="p-6 border-b border-white/10">
        <h1 className="text-2xl font-bold text-[#e94560] tracking-widest">FOR U</h1>
      </div>

      {session?.user && (
        <div className="p-4 border-b border-white/10 flex items-center gap-3">
          {session.user.image ? (
            <img
              src={session.user.image}
              alt=""
              className="w-8 h-8 rounded-full"
            />
          ) : (
            <div className="w-8 h-8 rounded-full bg-[#e94560] flex items-center justify-center text-white text-sm font-bold">
              {session.user.name?.[0] ?? "U"}
            </div>
          )}
          <span className="text-white text-sm truncate">
            {session.user.name ?? "User"}
          </span>
        </div>
      )}

      <nav className="flex-1 py-4">
        {navItems.map((item) => {
          const active = pathname === item.href || pathname?.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-6 py-3 text-sm transition-colors ${
                active
                  ? "bg-[#e94560]/20 text-[#e94560] border-r-2 border-[#e94560]"
                  : "text-white/70 hover:text-white hover:bg-white/5"
              }`}
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/10">
        <button
          onClick={() => signOut()}
          className="w-full px-4 py-2 text-sm text-white/70 hover:text-white hover:bg-white/5 rounded transition-colors"
        >
          Sign Out
        </button>
      </div>
    </aside>
  );
}
