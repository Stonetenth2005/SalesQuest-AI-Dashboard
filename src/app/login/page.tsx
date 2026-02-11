"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Zap, ShieldAlert, CheckCircle2, AlertOctagon, ArrowRight } from "lucide-react";
import { useState, Suspense } from "react";
import { supabase } from "@/utils/supabase/client";
import { useSearchParams } from "next/navigation";

const ErrorBanner = ({ message }: { message: string }) => (
    <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        className="mb-6 p-4 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-start gap-3"
    >
        <AlertOctagon className="text-red-500 shrink-0 mt-0.5" size={18} />
        <div className="flex-1">
            <p className="text-[10px] font-black uppercase tracking-widest text-red-500 mb-1">Access Protocol Failed</p>
            <p className="text-xs font-bold text-slate-400 leading-relaxed italic">{message}</p>
        </div>
    </motion.div>
);

function LoginContent() {
    const searchParams = useSearchParams();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(() => {
        const err = searchParams.get('error');
        if (err === 'unauthorized') return "Your email is not in the authorized participant or admin list.";
        if (err === 'auth_failed') return "Handshake failed. Authenticated identity not found in mission rosters.";
        if (err === 'exchange_failed') return "Security token exchange failed. Please re-initialize.";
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
            setError(error.message);
            setIsLoading(false);
        }
    };

    return (
        <main className="w-full max-w-[420px] relative z-10">
            {/* Header Section */}
            <div className="flex flex-col items-center mb-10 text-center">
                <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="w-16 h-16 bg-white/[0.03] border border-white/10 rounded-[28px] flex items-center justify-center mb-6 shadow-2xl relative overflow-hidden group"
                >
                    <Zap className="w-8 h-8 text-accent-pink fill-current group-hover:scale-110 transition-transform relative z-10" />
                    <div className="absolute inset-0 bg-gradient-to-br from-accent-pink/20 to-transparent" />
                </motion.div>

                <h1 className="text-3xl font-black text-white uppercase tracking-tight">
                    SalesQuest <span className="text-accent-pink italic lowercase text-lg">auth</span>
                </h1>
                <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.3em] mt-3 flex items-center gap-2">
                    <span className={`w-1.5 h-1.5 rounded-full bg-accent-pink shadow-[0_0_8px_currentColor]`} />
                    Secure Identity Verification
                </p>
            </div>

            <div className="relative">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={error ? 'error' : 'login'}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="space-y-6"
                    >
                        {error && <ErrorBanner message={error} />}

                        <div className="bg-white/5 border border-white/10 rounded-[40px] p-10 backdrop-blur-md">
                            <div className="space-y-6">
                                <div className="text-center space-y-2 mb-4">
                                    <h2 className="text-lg font-black text-white uppercase tracking-tight">Authorization Required</h2>
                                    <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest leading-relaxed">
                                        Authenticate using your official Google Workspace account to access the SalesQuest system.
                                    </p>
                                </div>

                                <button
                                    onClick={handleGoogleLogin}
                                    disabled={isLoading}
                                    className="w-full h-16 rounded-2xl bg-white text-[#0a0b0f] font-black text-xs uppercase tracking-widest flex items-center justify-center gap-4 hover:bg-white/95 transition-all active:scale-[0.98] shadow-[0_20px_40px_rgba(255,255,255,0.1)] disabled:opacity-50"
                                >
                                    {isLoading ? (
                                        <div className="w-5 h-5 border-2 border-[#0a0b0f]/20 border-t-[#0a0b0f] rounded-full animate-spin" />
                                    ) : (
                                        <>
                                            <svg className="w-5 h-5" viewBox="0 0 24 24">
                                                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                                                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                                                <path fill="#FBBC05" d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.84z" />
                                                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                                            </svg>
                                            Initiate Google Handshake
                                        </>
                                    )}
                                </button>

                                <p className="text-[9px] text-center font-black uppercase text-slate-700 tracking-tighter">
                                    Secure Login Powered by Supabase Auth Engine
                                </p>
                            </div>
                        </div>
                    </motion.div>
                </AnimatePresence>
            </div>

            {/* Status bar */}
            <div className="mt-10 flex justify-center">
                <div className="flex items-center gap-3 px-4 py-2 rounded-full border border-white/5 bg-white/[0.01]">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981]" />
                    <span className="text-[8px] font-black uppercase tracking-[0.2em] text-slate-600 whitespace-nowrap">Encryption: 2048-BIT AES | STATUS: ACTIVE</span>
                </div>
            </div>
        </main>
    );
}

export default function LoginPage() {
    return (
        <div className="min-h-screen bg-[#0a0b0f] flex items-center justify-center p-6 relative overflow-hidden">
            {/* Ambient background decor */}
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-accent-pink/5 blur-[120px] rounded-full pointer-events-none" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-accent-red/5 blur-[120px] rounded-full pointer-events-none" />

            <Suspense fallback={
                <div className="flex items-center justify-center">
                    <div className="w-8 h-8 border-4 border-accent-pink border-t-transparent rounded-full animate-spin" />
                </div>
            }>
                <LoginContent />
            </Suspense>
        </div>
    );
}
