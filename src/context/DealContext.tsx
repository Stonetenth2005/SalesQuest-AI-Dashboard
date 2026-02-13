"use client";

import React, { createContext, useContext, useState, ReactNode, useEffect } from "react";
import { supabase } from "@/utils/supabase/client";

interface DealData {
    id: string;
    totalValue: number;
    itemCount: number;
    date: string;
    published: boolean;
    rows: Array<{ name: string; qty: number; cost: number }>;
    notes: string;
}

interface DealContextType {
    hasDeal: boolean;
    dealData: DealData | null;
    createDeal: (data: any) => Promise<void>;
    loading: boolean;
    leaderId: string | null;
    teamName: string | null;
    userEmail: string | null;
    isBlocked: boolean;
    warningMessage: string | null;
    globalAnnouncement: string | null;
}

const DealContext = createContext<DealContextType | undefined>(undefined);

export function DealProvider({ children }: { children: ReactNode }) {
    const [hasDeal, setHasDeal] = useState(false);
    const [dealData, setDealData] = useState<DealData | null>(null);
    const [loading, setLoading] = useState(true);

    const [leaderId, setLeaderId] = useState<string | null>(null);
    const [teamName, setTeamName] = useState<string | null>(null);
    const [userEmail, setUserEmail] = useState<string | null>(null);
    const [isBlocked, setIsBlocked] = useState(false);
    const [warningMessage, setWarningMessage] = useState<string | null>(null);
    const [globalAnnouncement, setGlobalAnnouncement] = useState<string | null>(null);

    useEffect(() => {
        const initSession = async () => {
            try {
                const { data, error } = await supabase.auth.getUser();

                // Handle the case where the refresh token is missing or invalid
                if (error && (error.message.includes('Refresh Token Not Found') || error.message.includes('Invalid Refresh Token'))) {
                    console.warn("Auth session corrupted, clearing...");
                    await supabase.auth.signOut();
                    setLoading(false);
                    return;
                }

                const user = data.user;
                if (user?.email) {
                    setUserEmail(user.email);
                    const { data: leader } = await supabase
                        .from('leaders')
                        .select('id, team_name, status, warning_message')
                        .or(`email.ilike.${user.email},id.eq.${user.id}`)
                        .maybeSingle();

                    if (leader) {
                        setLeaderId(leader.id);
                        setTeamName(leader.team_name);
                        setIsBlocked(leader.status === 'blocked');
                        setWarningMessage(leader.warning_message);
                    } else {
                        setLoading(false);
                    }

                    const { data: setting } = await supabase
                        .from('system_settings')
                        .select('value')
                        .eq('key', 'global_announcement')
                        .maybeSingle();

                    if (setting?.value) {
                        setGlobalAnnouncement(setting.value as string);
                    }
                } else {
                    setLoading(false);
                }
            } catch (err: any) {
                console.error("Session init failed:", err);
                if (err.message?.includes('Refresh Token Not Found')) {
                    await supabase.auth.signOut();
                }
                setLoading(false);
            }
        };
        initSession();
    }, []);

    // Polling status check every 5 seconds
    useEffect(() => {
        if (!userEmail) return;

        const checkStatus = async () => {
            try {
                const { data: leader, error } = await supabase
                    .from('leaders')
                    .select('status, warning_message')
                    .or(`email.ilike.${userEmail},id.eq.${leaderId || '00000000-0000-0000-0000-000000000000'}`)
                    .maybeSingle();

                if (error && error.message.includes('Refresh Token Not Found')) {
                    await supabase.auth.signOut();
                    window.location.href = '/login';
                    return;
                }

                if (leader) {
                    setIsBlocked(leader.status === 'blocked');
                    setWarningMessage(leader.warning_message);
                }

                const { data: setting } = await supabase
                    .from('system_settings')
                    .select('value')
                    .eq('key', 'global_announcement')
                    .maybeSingle();

                if (setting?.value) {
                    setGlobalAnnouncement(setting.value as string);
                } else {
                    setGlobalAnnouncement(null);
                }
            } catch (err: any) {
                if (err.message?.includes('Refresh Token Not Found')) {
                    await supabase.auth.signOut();
                    window.location.href = '/login';
                }
            }
        };

        const interval = setInterval(checkStatus, 5000);
        return () => clearInterval(interval);
    }, [userEmail]);

    useEffect(() => {
        if (!leaderId) return;

        async function fetchDeal() {
            try {
                const response = await fetch(`/api/deal?leader_id=${leaderId}`);
                const data = await response.json();

                if (data && !data.error) {
                    setDealData({
                        id: data.id,
                        totalValue: data.committed_cost,
                        itemCount: data.products ? data.products.reduce((acc: number, p: any) => acc + (p.quantity || 0), 0) : 0,
                        date: new Date(data.created_at).toLocaleString(),
                        published: data.published,
                        rows: data.products ? data.products.map((p: any) => ({
                            name: p.product_name,
                            qty: p.quantity ?? 0,
                            cost: p.cost ?? 0
                        })) : [],
                        notes: data.creative_notes
                    });
                    setHasDeal(true);
                }
            } catch (err) {
                console.error("Failed to fetch deal:", err);
            } finally {
                setLoading(false);
            }
        }
        fetchDeal();
    }, [leaderId]);

    const createDeal = async (data: any) => {
        if (!leaderId) return;
        setLoading(true);
        try {
            const response = await fetch('/api/deal/create', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    leader_id: leaderId,
                    products: data.rows.map((row: any) => ({
                        name: row.name,
                        qty: row.qty,
                        cost: row.cost
                    })),
                    creative_notes: data.notes
                })
            });

            const result = await response.json();
            if (result && !result.error) {
                setDealData({
                    id: result.id,
                    totalValue: result.committed_cost,
                    itemCount: result.products ? result.products.reduce((acc: number, p: any) => acc + (p.quantity || 0), 0) : 0,
                    date: new Date(result.created_at).toLocaleString(),
                    published: result.published || false,
                    rows: result.products ? result.products.map((p: any) => ({
                        name: p.product_name,
                        qty: p.quantity ?? 0,
                        cost: p.cost ?? 0
                    })) : [],
                    notes: result.creative_notes
                });
                setHasDeal(true);
            } else {
                alert(result.error);
            }
        } catch (err) {
            console.error("Failed to create deal:", err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <DealContext.Provider value={{ hasDeal, dealData, createDeal, loading, leaderId, teamName, userEmail, isBlocked, warningMessage, globalAnnouncement }}>
            {children}
        </DealContext.Provider>
    );
}

export function useDeal() {
    const context = useContext(DealContext);
    if (context === undefined) {
        throw new Error("useDeal must be used within a DealProvider");
    }
    return context;
}
