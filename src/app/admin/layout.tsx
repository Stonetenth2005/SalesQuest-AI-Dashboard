"use client";

import { AdminSidebar } from "@/components/AdminSidebar";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import Link from "next/link";

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    return (
        <div className="flex min-h-screen bg-[#0a0b0f] relative overflow-x-hidden">
            {/* Mobile Header */}
            <header className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-[#0a0b0f]/80 backdrop-blur-md border-b border-white/5 flex items-center justify-between px-6 z-[60]">
                <Link href="/admin" className="font-black text-lg text-white tracking-tighter uppercase">
                    Sales<span className="text-accent-red">Quest</span> <span className="text-[10px] text-slate-500 ml-1">Admin</span>
                </Link>
                <button
                    onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                    className="p-2 text-slate-400 hover:text-white transition-colors"
                >
                    {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
                </button>
            </header>

            {/* Sidebar with mobile state */}
            <AdminSidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

            <main className="flex-1 lg:ml-72 mt-16 lg:mt-0 w-full min-w-0">
                {children}
            </main>
        </div>
    );
}
