"use client";

import { SpectatorNavbar } from "@/components/SpectatorNavbar";
import { SpectatorDashboard } from "@/components/SpectatorDashboard";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/utils/supabase/client";
import { useDeal } from "@/context/DealContext";

export default function SpectatorInventoryPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const { userEmail } = useDeal();

    useEffect(() => {
        const checkUser = async () => {
            // ... Authentication Logic is repeated here for security, ideally could be a HOC or Hook ...
            // For brevity, using the same logic as dashboard
            try {
                const { data: { session } } = await supabase.auth.getSession();
                if (!session) {
                    router.replace("/spectator/login");
                    return;
                }

                const user = session.user;
                const email = user.email || '';

                const { data: admin } = await supabase.from('admins').select('email').or(`email.ilike.${email},id.eq.${user.id}`).maybeSingle();
                if (admin) { router.replace("/admin"); return; }

                const { data: leader } = await supabase.from('leaders').select('email').or(`email.ilike.${email},id.eq.${user.id}`).maybeSingle();
                if (leader) { router.replace("/"); return; }

                const { data: spectator } = await supabase.from('spectators').select('email').ilike('email', email).maybeSingle();
                if (!spectator) { await supabase.auth.signOut(); router.replace("/spectator/login?error=unauthorized"); return; }

                setLoading(false);
            } catch (err) {
                console.error("Auth check failed:", err);
                router.replace("/spectator/login");
            }
        };
        checkUser();
    }, [router]);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="w-10 h-10 border-t-2 border-accent-pink rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div className="p-4 md:p-8 min-h-screen bg-[#0a0b0f] text-white">
            <SpectatorNavbar />

            <main className="max-w-7xl mx-auto">
                <header className="mb-8 md:mb-12 mt-6 md:mt-8 px-2 md:px-0">
                    <h1 className="text-3xl md:text-5xl font-light tracking-wide text-slate-300">
                        Global <span className="text-accent-pink font-bold italic drop-shadow-[0_0_15px_rgba(200,90,110,0.3)]">Inventory</span>
                    </h1>
                </header>

                <div className="px-2 md:px-0">
                    {/* Reusing SpectatorDashboard which is essentially the inventory grid now */}
                    <SpectatorDashboard />
                </div>
            </main>
        </div>
    );
}
