"use client";

import React, { createContext, useContext, useState, ReactNode, useEffect } from "react";
import { supabase } from "@/utils/supabase/client";

interface DealData {
    id: string;
    totalValue: number;
    itemCount: number;
    date: string;
    published: boolean;
    rows: Array<{ qty: number; cost: number }>;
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
}

const DealContext = createContext<DealContextType | undefined>(undefined);

export function DealProvider({ children }: { children: ReactNode }) {
    const [hasDeal, setHasDeal] = useState(false);
    const [dealData, setDealData] = useState<DealData | null>(null);
    const [loading, setLoading] = useState(true);

    const [leaderId, setLeaderId] = useState<string | null>(null);
    const [teamName, setTeamName] = useState<string | null>(null);
    const [userEmail, setUserEmail] = useState<string | null>(null);

    useEffect(() => {
        const initSession = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (user?.email) {
                setUserEmail(user.email);
                const { data: leader } = await supabase
                    .from('leaders')
                    .select('id, team_name')
                    .ilike('email', user.email)
                    .maybeSingle();

                if (leader) {
                    setLeaderId(leader.id);
                    setTeamName(leader.team_name);
                }
            }
        };
        initSession();
    }, []);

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
                        itemCount: (data.product1_qty || 0) + (data.product2_qty || 0) + (data.product3_qty || 0),
                        date: new Date(data.created_at).toLocaleString(),
                        published: data.published, // Add this
                        rows: [
                            { qty: data.product1_qty, cost: data.product1_cost },
                            { qty: data.product2_qty, cost: data.product2_cost },
                            { qty: data.product3_qty, cost: data.product3_cost },
                        ],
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
                    products: data.rows.map((row: any, i: number) => ({
                        type: i + 1,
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
                    itemCount: (result.product1_qty || 0) + (result.product2_qty || 0) + (result.product3_qty || 0),
                    date: new Date(result.created_at).toLocaleString(),
                    published: result.published || false,
                    rows: [
                        { qty: result.product1_qty, cost: result.product1_cost },
                        { qty: result.product2_qty, cost: result.product2_cost },
                        { qty: result.product3_qty, cost: result.product3_cost },
                    ],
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
        <DealContext.Provider value={{ hasDeal, dealData, createDeal, loading, leaderId, teamName, userEmail }}>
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
