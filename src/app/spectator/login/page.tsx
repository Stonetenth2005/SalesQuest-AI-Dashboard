"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Eye, ShieldAlert } from "lucide-react"; // Changed icon to Eye for Spectator
import { useState, Suspense } from "react";
import { supabase } from "@/utils/supabase/client";
import { useSearchParams } from "next/navigation";

const ErrorBanner = ({ message }: { message: string }) => (
    <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="mb-8 p-6 rounded-[32px] bg-red-500/5 border border-red-500/20 text-center"
    >
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-red-500 mb-2">Access Control</p>
        <p className="text-sm font-medium text-slate-400 italic">{message}</p>
    </motion.div>
);

function LoginContent() {
    const searchParams = useSearchParams();
    const [isLoading, setIsLoading] = useState(false);
    const [error] = useState<string | null>(() => {
        const err = searchParams.get('error');
        if (err === 'unauthorized') return "Spectator access only. If you represent a team, please use the main portal.";
        if (err === 'auth_failed') return "Identity verification failed.";
        return null;
    });

    const handleGoogleLogin = async () => {
        setIsLoading(true);
        const { error } = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
                redirectTo: `${window.location.origin}/auth/callback`,
            },
        });
        if (error) {
            setIsLoading(false);
        }
    };

    return (
        <main className="w-full max-w-[400px] relative z-10 flex flex-col items-center">
            {/* Minimal Logo */}
            <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="mb-12 group"
            >
                <div className="w-20 h-20 bg-white/5 border border-white/10 shadow-[0_0_50px_rgba(255,255,255,0.05)] rounded-[32px] flex items-center justify-center transition-all group-hover:scale-105 active:scale-95 backdrop-blur-md">
                    <Eye className="w-10 h-10 text-white/80 fill-current" />
                </div>
            </motion.div>

            {/* Simple Text */}
            <div className="text-center mb-12">
                <h1 className="text-4xl font-black text-white tracking-tighter uppercase mb-2">
                    Spectator <span className="text-accent-pink italic block text-xl normal-case tracking-normal drop-shadow-[0_0_15px_rgba(255,0,127,0.5)]">Access Portal</span>
                </h1>
                <p className="text-xs font-medium text-slate-500 mt-4 max-w-[280px] mx-auto leading-relaxed">
                    View live global standings and team performance metrics in read-only mode.
                </p>
            </div>

            <div className="w-full">
                <AnimatePresence>
                    {error && <ErrorBanner message={error} />}
                </AnimatePresence>

                {/* The Single Button */}
                <motion.button
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.1 }}
                    onClick={handleGoogleLogin}
                    disabled={isLoading}
                    className="w-full h-20 rounded-[32px] bg-white text-black font-black text-sm uppercase tracking-widest flex items-center justify-center gap-4 hover:shadow-[0_20px_60px_rgba(255,255,255,0.15)] transition-all active:scale-[0.98] disabled:opacity-50 group"
                >
                    {isLoading ? (
                        <div className="w-6 h-6 border-3 border-black/10 border-t-black rounded-full animate-spin" />
                    ) : (
                        <>
                            <svg className="w-6 h-6 group-hover:scale-110 transition-transform" viewBox="0 0 24 24">
                                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                                <path fill="#FBBC05" d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.84z" />
                                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                            </svg>
                            Enter as Spectator
                        </>
                    )}
                </motion.button>
            </div>

            <div className="mt-12 flex items-center justify-center gap-2 opacity-50 hover:opacity-100 transition-opacity">
                <ShieldAlert className="w-3 h-3 text-slate-500" />
                <p className="text-[9px] font-bold uppercase text-slate-500 tracking-[0.2em]">
                    Restricted Area
                </p>
            </div>
        </main>
    );
}

export default function SpectatorLoginPage() {
    return (
        <div className="min-h-screen bg-[#0a0b0f] flex items-center justify-center p-6 md:p-8 relative overflow-hidden text-white text-center">
            {/* Ambient Background specific for Spectator */}
            <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-blue-500/5 blur-[180px] rounded-full pointer-events-none" />
            <div className="absolute bottom-[-10%] right-[-20%] w-[60%] h-[60%] bg-purple-500/5 blur-[180px] rounded-full pointer-events-none" />

            <Suspense fallback={<div className="w-10 h-10 border-4 border-white/10 border-t-white rounded-full animate-spin" />}>
                <LoginContent />
            </Suspense>
        </div>
    );
}
