"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, Upload, Send, Package, CheckCircle2, FileText, AlertCircle } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { useDeal } from "@/context/DealContext";
import { supabase } from "@/utils/supabase/client";

interface SubmitSalesModalProps {
    isOpen: boolean;
    onClose: () => void;
}

interface SaleItem {
    name: string;
    qty: number;
    price: number;
}

export function SubmitSalesModal({ isOpen, onClose }: SubmitSalesModalProps) {
    const { leaderId } = useDeal();
    const [step, setStep] = useState<'form' | 'submitting' | 'success' | 'error'>('form');
    const [errorMessage, setErrorMessage] = useState("");
    const [items, setItems] = useState<SaleItem[]>([
        { name: "Asset Prime", qty: 0, price: 0 },
        { name: "Asset Elite", qty: 0, price: 0 },
        { name: "System Node", qty: 0, price: 0 }
    ]);
    const [inventory, setInventory] = useState<any>(null);
    const [file, setFile] = useState<File | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (!leaderId || !isOpen) return;

        const fetchInventory = async () => {
            try {
                const res = await fetch(`/api/inventory?leader_id=${leaderId}`);
                const data = await res.json();
                if (Array.isArray(data) && data.length > 0) {
                    const myInv = data[0]; // Since we filtered by leader_id
                    setInventory({
                        1: myInv.p1_remaining,
                        2: myInv.p2_remaining,
                        3: myInv.p3_remaining
                    });
                }
            } catch (err) {
                console.error("Failed to fetch inventory for modal:", err);
            }
        };

        fetchInventory();
    }, [leaderId, isOpen]);

    const updateItem = (index: number, field: keyof SaleItem, value: number) => {
        const newItems = [...items];
        const val = Math.max(0, value);

        newItems[index] = { ...newItems[index], [field]: val };
        setItems(newItems);
    };

    const totalSales = items.reduce((sum, item) => sum + (item.qty * item.price), 0);

    const uploadFile = async (file: File) => {
        const fileExt = file.name.split('.').pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const filePath = `${leaderId}/${fileName}`;

        const formData = new FormData();
        formData.append('file', file);
        formData.append('path', filePath);

        const response = await fetch('/api/upload', {
            method: 'POST',
            body: formData,
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Failed to upload proof');
        }

        return { publicUrl: data.publicUrl, hash: data.hash };
    };

    const hasOversell = items.some(item => {
        if (item.qty <= 0) return false;
        const typeId = item.name === "Asset Prime" ? 1 : item.name === "Asset Elite" ? 2 : 3;
        return inventory && item.qty > (inventory[typeId] || 0);
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!leaderId || !file || hasOversell) return;

        setStep('submitting');
        setErrorMessage("");

        try {
            // 0. Final Inventory Check (just in case)
            if (inventory) {
                for (const item of items) {
                    if (item.qty > 0) {
                        const typeId = item.name === "Asset Prime" ? 1 : item.name === "Asset Elite" ? 2 : 3;
                        const stock = inventory[typeId] || 0;
                        if (item.qty > stock) {
                            setErrorMessage(`Oversell Detected! You only have ${stock} units of ${item.name} remaining.`);
                            setStep('error');
                            return;
                        }
                    }
                }
            }

            // 1. Upload File
            const uploadResult = await uploadFile(file);

            // 2. Prepare Data
            const payload = {
                leader_id: leaderId,
                payment_type: "digital", // 'cash' or 'digital'
                claimed_amount: totalSales,
                items: items
                    .filter(i => i.qty > 0)
                    .map((item, idx) => ({
                        type: item.name === "Asset Prime" ? 1 : item.name === "Asset Elite" ? 2 : 3,
                        qty: item.qty,
                        price: item.price
                    })),
                screenshots: [
                    {
                        url: uploadResult.publicUrl,
                        hash: uploadResult.hash
                    }
                ]
            };

            // 3. Submit to API
            const response = await fetch('/api/submission/create', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            const result = await response.json();

            if (!response.ok) throw new Error(result.error || "Submission failed");

            // 4. Success
            setStep('success');
            setTimeout(() => {
                onClose();
                setTimeout(() => {
                    setStep('form');
                    setItems([
                        { name: "Asset Prime", qty: 0, price: 0 },
                        { name: "Asset Elite", qty: 0, price: 0 },
                        { name: "System Node", qty: 0, price: 0 }
                    ]);
                    setFile(null);
                }, 500);
            }, 3000);

        } catch (err: any) {
            console.error("Submission Error:", err);
            setErrorMessage(err.message || "Failed to submit sales.");
            setStep('error');
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-black/80 backdrop-blur-xl"
                    />

                    {/* Modal Content */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className="relative w-full max-w-2xl bg-[#0d0e12] border border-white/10 rounded-[48px] overflow-hidden shadow-[0_0_100px_rgba(255,0,127,0.15)]"
                    >
                        {/* Top Accent Line */}
                        <div className="h-2 w-full bg-gradient-to-r from-accent-pink to-accent-red" />

                        <div className="p-10">
                            {/* Header */}
                            <div className="flex justify-between items-start mb-10">
                                <div>
                                    <div className="flex items-center gap-2 text-accent-pink mb-2">
                                        <Send className="w-5 h-5" />
                                        <span className="text-[10px] font-black uppercase tracking-[0.3em]">Sales Finalization</span>
                                    </div>
                                    <h2 className="text-3xl font-black text-white uppercase tracking-tight">Submit Transaction Manifest</h2>
                                </div>
                                <button
                                    onClick={onClose}
                                    className="p-3 rounded-2xl bg-white/5 hover:bg-white/10 text-slate-400 transition-colors"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-8">
                                <AnimatePresence mode="wait">
                                    {step === 'form' && (
                                        <motion.div
                                            key="form"
                                            initial={{ opacity: 0, x: -20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            exit={{ opacity: 0, x: 20 }}
                                            className="space-y-8"
                                        >
                                            {/* Items Table */}
                                            <div className="space-y-4">
                                                <div className="flex justify-between items-center mb-4">
                                                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Items Sold Manifest</span>
                                                </div>

                                                <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                                                    {items.map((item, idx) => (
                                                        <motion.div
                                                            key={idx}
                                                            initial={{ opacity: 0, scale: 0.95 }}
                                                            animate={{ opacity: 1, scale: 1 }}
                                                            className="flex gap-4 items-center group"
                                                        >
                                                            <div className="flex-1 bg-white/[0.03] border border-white/5 rounded-2xl p-4 flex gap-4">
                                                                <div className="flex-[2] space-y-1">
                                                                    <div className="flex justify-between items-center">
                                                                        <label className="text-[9px] font-black text-slate-600 uppercase tracking-widest block">Item Category</label>
                                                                        {inventory && (
                                                                            <span className="text-[8px] font-bold text-slate-500 uppercase">
                                                                                Stock: {inventory[item.name === "Asset Prime" ? 1 : item.name === "Asset Elite" ? 2 : 3] || 0}
                                                                            </span>
                                                                        )}
                                                                    </div>
                                                                    <input
                                                                        readOnly
                                                                        type="text"
                                                                        value={item.name}
                                                                        className="w-full bg-transparent border-none p-0 text-sm font-bold text-accent-pink/80 cursor-default focus:ring-0"
                                                                    />
                                                                </div>
                                                                <div className="flex-1 space-y-1 border-l border-white/5 pl-4">
                                                                    <div className="flex justify-between items-center">
                                                                        <label className="text-[9px] font-black text-slate-600 uppercase tracking-widest block">Qty</label>
                                                                        {inventory && item.qty > (inventory[item.name === "Asset Prime" ? 1 : item.name === "Asset Elite" ? 2 : 3] || 0) && (
                                                                            <span className="text-[8px] font-black text-red-500 uppercase">Limit Error</span>
                                                                        )}
                                                                    </div>
                                                                    <input
                                                                        required
                                                                        type="number"
                                                                        min="0"
                                                                        value={item.qty}
                                                                        onChange={(e) => updateItem(idx, 'qty', parseInt(e.target.value) || 0)}
                                                                        className={`w-full bg-transparent border-none p-0 text-sm font-bold focus:ring-0 no-spinner ${inventory && item.qty > (inventory[item.name === "Asset Prime" ? 1 : item.name === "Asset Elite" ? 2 : 3] || 0)
                                                                            ? "text-red-500" : "text-white"
                                                                            }`}
                                                                    />
                                                                </div>
                                                                <div className="flex-1 space-y-1 border-l border-white/5 pl-4">
                                                                    <label className="text-[9px] font-black text-slate-600 uppercase tracking-widest block">Price</label>
                                                                    <div className="flex items-center gap-1">
                                                                        <span className="text-xs font-bold text-accent-pink italic">₹</span>
                                                                        <input
                                                                            required
                                                                            type="number"
                                                                            min="0"
                                                                            value={item.price}
                                                                            onChange={(e) => updateItem(idx, 'price', parseInt(e.target.value) || 0)}
                                                                            className="w-full bg-transparent border-none p-0 text-sm font-bold text-white focus:ring-0 no-spinner"
                                                                        />
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </motion.div>
                                                    ))}
                                                </div>
                                            </div>

                                            {/* Total and Upload Section */}
                                            <div className="grid grid-cols-2 gap-8 items-stretch">
                                                {/* Upload */}
                                                <div className="flex flex-col h-full space-y-4">
                                                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">Payment Proof</span>
                                                    <div
                                                        onClick={() => fileInputRef.current?.click()}
                                                        className={`relative flex-1 p-8 rounded-[32px] border-2 border-dashed transition-all cursor-pointer flex flex-col items-center justify-center gap-3 ${file ? 'border-emerald-500/50 bg-emerald-500/5' : 'border-white/10 hover:border-accent-pink/50 hover:bg-white/[0.02]'}`}
                                                    >
                                                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors ${file ? 'bg-emerald-500/20 text-emerald-400' : 'bg-white/5 text-slate-600'}`}>
                                                            {file ? <FileText className="w-6 h-6" /> : <Upload className="w-6 h-6" />}
                                                        </div>
                                                        <div className="text-center">
                                                            <p className="text-xs font-bold text-slate-300">
                                                                {file ? file.name : "Click to Upload Verification"}
                                                            </p>
                                                            <p className="text-[9px] text-slate-600 font-black uppercase tracking-widest mt-1">
                                                                {file ? "Verified Protocol: 1 File" : "Limit: 1 Visual Proof (PDF, JPG, PNG)"}
                                                            </p>
                                                        </div>
                                                        <input
                                                            type="file"
                                                            ref={fileInputRef}
                                                            onChange={(e) => setFile(e.target.files?.[0] || null)}
                                                            className="hidden"
                                                            accept=".pdf,.jpg,.jpeg,.png"
                                                        />
                                                    </div>
                                                </div>

                                                {/* Summary */}
                                                <div className="flex flex-col h-full space-y-4">
                                                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">Settlement Summary</span>
                                                    <div className="flex-1 flex flex-col gap-4">
                                                        <div className="flex-1 p-8 rounded-[32px] bg-gradient-to-br from-white/[0.05] to-transparent border border-white/10 flex flex-col justify-center">
                                                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1">Cumulative Valuation</span>
                                                            <div className="text-4xl font-black text-white flex items-baseline gap-1">
                                                                <span className="text-lg font-bold text-accent-pink italic">₹</span>
                                                                <span>{totalSales.toLocaleString('en-IN')}</span>
                                                            </div>
                                                        </div>
                                                        <button
                                                            type="submit"
                                                            disabled={totalSales === 0 || !file || hasOversell}
                                                            className={`w-full py-5 rounded-[24px] font-black text-sm uppercase tracking-widest transition-all flex items-center justify-center gap-3 ${totalSales > 0 && file && !hasOversell
                                                                ? "bg-accent-pink text-white shadow-[0_15px_30px_rgba(255,0,127,0.3)] hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
                                                                : "bg-white/5 text-slate-600 cursor-not-allowed border border-white/5"
                                                                }`}
                                                        >
                                                            {!file ? (
                                                                <>
                                                                    <Upload className="w-5 h-5" />
                                                                    Attach Proof
                                                                </>
                                                            ) : totalSales === 0 ? (
                                                                <>
                                                                    <Package className="w-5 h-5" />
                                                                    Add Items
                                                                </>
                                                            ) : hasOversell ? (
                                                                <>
                                                                    <AlertCircle className="w-5 h-5 text-red-500" />
                                                                    Limit Exceeded
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <CheckCircle2 className="w-5 h-5" />
                                                                    Execute Settlement
                                                                </>
                                                            )}
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        </motion.div>
                                    )}

                                    {step === 'submitting' && (
                                        <motion.div
                                            key="submitting"
                                            initial={{ opacity: 0, scale: 0.9 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            className="py-20 flex flex-col items-center justify-center text-center"
                                        >
                                            <div className="relative mb-8">
                                                <div className="absolute inset-0 bg-accent-pink/30 blur-3xl rounded-full animate-pulse" />
                                                <div className="relative w-24 h-24 border-4 border-accent-pink/20 border-t-accent-pink rounded-full animate-spin" />
                                            </div>
                                            <h3 className="text-2xl font-black text-white uppercase tracking-widest">Verifying Transaction</h3>
                                            <p className="text-slate-500 font-medium mt-2 italic">Cross-referencing ledger entries with payment manifest...</p>
                                        </motion.div>
                                    )}

                                    {step === 'error' && (
                                        <motion.div
                                            key="error"
                                            initial={{ opacity: 0, scale: 0.9 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            className="py-12 flex flex-col items-center"
                                        >
                                            <div className="w-32 h-32 rounded-full bg-red-500/20 flex items-center justify-center mb-8 relative">
                                                <motion.div
                                                    initial={{ scale: 0 }}
                                                    animate={{ scale: 1 }}
                                                    transition={{ type: "spring", damping: 12 }}
                                                >
                                                    <AlertCircle className="w-16 h-16 text-red-500" />
                                                </motion.div>
                                            </div>

                                            <div className="text-center space-y-4">
                                                <h3 className="text-2xl font-black text-white uppercase tracking-tight">Submission Failed</h3>
                                                <p className="text-slate-400 max-w-sm mx-auto">{errorMessage}</p>
                                                <button
                                                    onClick={() => setStep('form')}
                                                    className="mt-4 px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold"
                                                >
                                                    Try Again
                                                </button>
                                            </div>
                                        </motion.div>
                                    )}

                                    {step === 'success' && (
                                        <motion.div
                                            key="success"
                                            initial={{ opacity: 0, scale: 0.9 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            className="py-12 flex flex-col items-center"
                                        >
                                            <div className="w-32 h-32 rounded-full bg-emerald-500/20 flex items-center justify-center mb-8 relative">
                                                <div className="absolute inset-0 bg-emerald-500/10 blur-2xl rounded-full animate-pulse" />
                                                <motion.div
                                                    initial={{ scale: 0 }}
                                                    animate={{ scale: 1 }}
                                                    transition={{ type: "spring", damping: 12 }}
                                                >
                                                    <CheckCircle2 className="w-16 h-16 text-emerald-400" />
                                                </motion.div>
                                            </div>

                                            <div className="text-center space-y-4">
                                                <div className="space-y-1">
                                                    <span className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.4em]">Settlement Secured</span>
                                                    <h3 className="text-3xl font-black text-white uppercase tracking-tight">Sales Manifest Recorded</h3>
                                                </div>

                                                <div className="max-w-xs mx-auto p-4 rounded-2xl bg-white/5 border border-white/5 flex gap-4 items-center">
                                                    <div className="w-12 h-12 rounded-xl bg-accent-pink/10 flex items-center justify-center">
                                                        <Package className="w-6 h-6 text-accent-pink" />
                                                    </div>
                                                    <div className="text-left">
                                                        <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Entry Ref</p>
                                                        <p className="text-sm font-black text-white uppercase">SALE-{Math.random().toString(36).substr(2, 6).toUpperCase()}</p>
                                                    </div>
                                                </div>

                                                <p className="text-slate-500 text-xs font-medium max-w-sm mx-auto italic mt-4">
                                                    The transaction has been locked into the global ledger. Profit calculations will update in real-time.
                                                </p>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </form>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
