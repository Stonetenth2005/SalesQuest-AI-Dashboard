"use client";
import { Navbar } from "@/components/Navbar";
import { SalesStatus } from "@/components/SalesStatus";
import { Leaderboard } from "@/components/Leaderboard";
import { ActionCards } from "@/components/ActionCards";
import { CurrentProfit } from "@/components/CurrentProfit";
import { ViewSalesStatus } from "@/components/ViewSalesStatus";
import { useState } from "react";
import { VendorDealModal } from "@/components/VendorDealModal";
import { useDeal } from "@/context/DealContext";

export default function Dashboard() {
  const [isVendorModalOpen, setIsVendorModalOpen] = useState(false);
  const { teamName } = useDeal();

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
