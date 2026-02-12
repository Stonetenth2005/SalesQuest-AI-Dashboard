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
  const { teamName, loading: contextLoading } = useDeal();
  const router = useRouter();
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.push("/login");
      } else {
        setAuthLoading(false);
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
    <div className="p-8">
      <Navbar onVendorDealClick={() => setIsVendorModalOpen(true)} />

      <main className="max-w-7xl mx-auto">
        <header className="mb-10 mt-4">
          <h1 className="text-4xl font-light">
            Hello, <span className="font-bold text-accent-pink">{teamName || 'Leader'}</span>
          </h1>
        </header>

        <div className="grid grid-cols-12 gap-6 items-stretch">
          <div className="col-span-8 flex flex-col gap-6">
            <div className="grid grid-cols-2 gap-6 items-stretch">
              <SalesStatus />
              <ViewSalesStatus />
            </div>

            <div className="grid grid-cols-2 gap-6 items-stretch">
              <CurrentProfit />
              <ActionCards />
            </div>
          </div>

          <div className="col-span-4">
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
