"use client";

import { Navbar } from "@/components/Navbar";
import { SalesStatus } from "@/components/SalesStatus";
import { Leaderboard } from "@/components/Leaderboard";
import { ActionCards } from "@/components/ActionCards";
import { CurrentProfit } from "@/components/CurrentProfit";
import { ViewSalesStatus } from "@/components/ViewSalesStatus";
import { useState, useEffect } from "react";
import { VendorDealModal } from "@/components/VendorDealModal";
import { useDeal } from "@/context/DealContext";
import { useRouter } from "next/navigation";
import { supabase } from "@/utils/supabase/client";

export default function Dashboard() {
  const [isVendorModalOpen, setIsVendorModalOpen] = useState(false);
  const { teamName, userEmail, loading: contextLoading } = useDeal();
  const router = useRouter();
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    const checkUser = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) {
          router.replace("/login");
        } else {
          setAuthLoading(false);
        }
      } catch (err) {
        console.error("Auth check failed:", err);
        router.replace("/login");
      }
    };
    checkUser();
  }, [router]);

  if (authLoading || contextLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-10 h-10 border-t-2 border-accent-pink rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 min-h-screen bg-[#0a0b0f] text-white">
      <Navbar onVendorDealClick={() => setIsVendorModalOpen(true)} />

      <main className="max-w-7xl mx-auto">
        <header className="mb-8 md:mb-12 mt-6 md:mt-8 px-2 md:px-0">
          <h1 className="text-3xl md:text-5xl font-black tracking-tight uppercase">
            Hello, <span className="text-accent-pink italic">{teamName || (userEmail ? userEmail.split('@')[0] : 'Leader')}</span>
          </h1>
          <p className="text-[10px] md:text-xs font-black uppercase tracking-[0.3em] text-slate-500 mt-2">
            Operational status: <span className="text-emerald-500">Active Protocol</span>
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8 items-stretch px-2 md:px-0">
          <div className="col-span-1 lg:col-span-8 flex flex-col gap-6 md:gap-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 items-stretch">
              <SalesStatus />
              <ViewSalesStatus />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 items-stretch">
              <CurrentProfit />
              <ActionCards />
            </div>
          </div>

          <div className="col-span-1 lg:col-span-4">
            <Leaderboard />
          </div>
        </div>
      </main>

      <VendorDealModal
        isOpen={isVendorModalOpen}
        onClose={() => setIsVendorModalOpen(false)}
      />
    </div>
  );
}
