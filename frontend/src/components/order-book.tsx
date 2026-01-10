'use client';

import React from 'react';
import { useFundingXStore } from '@/lib/store';
import { formatFundingRate } from '@/lib/extended-api';

interface DepthLevel {
    rate: number;
    size: number;
    total: number;
}

export function OrderBook() {
    const { selectedMarket } = useFundingXStore();
    const [depth, setDepth] = React.useState<{ asks: DepthLevel[], bids: DepthLevel[] }>({ asks: [], bids: [] });
    const [mounted, setMounted] = React.useState(false);

    React.useEffect(() => {
        setMounted(true);
    }, []);

    React.useEffect(() => {
        const generateDepth = (baseRate: number, isAsk: boolean): DepthLevel[] => {
            let currentRate = baseRate;
            let cumulative = 0;
            return Array.from({ length: 10 }).map((_, i) => {
                const spread = 0.00002 * (i + 1);
                currentRate = isAsk ? baseRate + spread : baseRate - spread;
                const size = 5000 + Math.random() * 25000;
                cumulative += size;
                return {
                    rate: currentRate,
                    size,
                    total: cumulative
                };
            });
        };

        const currentRate = selectedMarket ? parseFloat(selectedMarket.fundingRate.toString()) : 0.0001;
        setDepth({
            asks: generateDepth(currentRate + 0.00001, true).reverse(),
            bids: generateDepth(currentRate - 0.00001, false)
        });
    }, [selectedMarket]);

    if (!mounted) return <div className="flex-1 bg-[#0a0a0f]" />;

    const currentRate = selectedMarket ? parseFloat(selectedMarket.fundingRate.toString()) : 0.0001;
    const { asks, bids } = depth;

    return (
        <div className="h-full flex flex-col bg-[#0a0a0f] border-b border-[#1a1a1f]">
            <div className="p-2 border-b border-[#1a1a1f] flex justify-between items-center bg-[#0d0d12]">
                <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Depth</span>
                <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-tighter">Implied Rate</span>
            </div>

            <div className="flex-1 flex flex-col overflow-hidden text-[10px]">
                {/* Asks */}
                <div className="flex-1 overflow-hidden flex flex-col justify-end">
                    {asks.map((level, i) => (
                        <div key={i} className="flex justify-between items-center px-4 py-0.5 hover:bg-white/[0.03] cursor-pointer relative group">
                            <div
                                className="absolute top-0 right-0 h-full bg-red-500/10 z-0 transition-opacity opacity-50 group-hover:opacity-100"
                                style={{ width: `${(level.size / 50000) * 100}%` }}
                            />
                            <span className="z-10 text-red-400/90 font-mono font-bold tracking-tighter">{formatFundingRate(level.rate)}</span>
                            <span className="z-10 text-zinc-500 font-mono">{(level.size / 1000).toFixed(1)}k</span>
                        </div>
                    ))}
                </div>

                {/* Current Quote */}
                <div className="py-2.5 px-4 border-y border-[#1a1a1f] bg-[#111116] flex justify-between items-center relative overflow-hidden group">
                    <div className={`absolute inset-0 opacity-10 blur-xl ${currentRate >= 0 ? 'bg-emerald-500' : 'bg-red-500'}`} />
                    <span className={`text-sm font-bold tracking-tight z-10 ${currentRate >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                        {formatFundingRate(currentRate)}
                    </span>
                    <span className="text-[9px] text-zinc-500 font-bold uppercase tracking-widest z-10">Mark</span>
                </div>

                {/* Bids */}
                <div className="flex-1 overflow-hidden">
                    {bids.map((level, i) => (
                        <div key={i} className="flex justify-between items-center px-4 py-0.5 hover:bg-white/[0.03] cursor-pointer relative group">
                            <div
                                className="absolute top-0 right-0 h-full bg-emerald-500/10 z-0 transition-opacity opacity-50 group-hover:opacity-100"
                                style={{ width: `${(level.size / 50000) * 100}%` }}
                            />
                            <span className="z-10 text-emerald-400/90 font-mono font-bold tracking-tighter">{formatFundingRate(level.rate)}</span>
                            <span className="z-10 text-zinc-500 font-mono">{(level.size / 1000).toFixed(1)}k</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
