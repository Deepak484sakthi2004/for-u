"use client";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function Home() {
  const { status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "authenticated") router.replace("/dashboard");
    else if (status === "unauthenticated") router.replace("/login");
  }, [status, router]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-[#0f0f0f]">
      <div className="animate-pulse text-[#e94560] text-xl font-semibold">Loading...</div>
    </div>
  );
}
