'use client';

import React from 'react';
import { Header } from './header';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutGrid, TrendingUp, Wallet, Settings, Zap, History, BarChart2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export function AppLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();

    const navItems = [
        { icon: TrendingUp, label: 'Trade', href: '/' },
        { icon: LayoutGrid, label: 'Portfolio', href: '/portfolio' },
        { icon: BarChart2, label: 'Markets', href: '/markets' },
        { icon: Wallet, label: 'Vaults', href: '/vaults' },
    ];

    return (
        <div className="flex h-screen bg-[#050505] text-zinc-100 font-sans selection:bg-emerald-500/30">
            {/* Slim Sidebar */}
            <aside className="w-[52px] flex flex-col items-center py-3 border-r border-[#1a1a1f] bg-[#0a0a0f] flex-shrink-0">
                <div className="mb-6">
                    <div className="w-8 h-8 flex items-center justify-center">
                        <Zap className="w-5 h-5 text-emerald-500 fill-emerald-500/20" />
                    </div>
                </div>

                <nav className="flex-1 flex flex-col gap-2 w-full px-1.5">
                    {navItems.map((item) => {
                        const isActive = pathname === item.href;
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={cn(
                                    "flex flex-col items-center justify-center py-2.5 rounded transition-all duration-200 group relative",
                                    isActive
                                        ? "text-emerald-400 bg-emerald-500/5"
                                        : "text-zinc-500 hover:text-zinc-200 hover:bg-white/[0.03]"
                                )}
                            >
                                {isActive && <div className="absolute left-0 top-1.5 bottom-1.5 w-[2px] bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)] rounded-r" />}
                                <item.icon className={cn("w-4 h-4", isActive && "fill-current")} />
                                <span className="text-[10px] font-bold mt-1 scale-90">{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>

                <div className="mt-auto flex flex-col gap-2 w-full px-1.5">
                    <button className="flex flex-col items-center justify-center py-2.5 rounded text-zinc-500 hover:text-zinc-200 hover:bg-white/[0.03] transition-all">
                        <History className="w-4 h-4" />
                        <span className="text-[10px] font-bold mt-1 scale-80 uppercase tracking-tighter">Hist</span>
                    </button>
                    <button className="flex flex-col items-center justify-center py-2.5 rounded text-zinc-500 hover:text-zinc-200 hover:bg-white/[0.03] transition-all">
                        <Settings className="w-4 h-4" />
                        <span className="text-[10px] font-bold mt-1 scale-80 uppercase tracking-tighter">Set</span>
                    </button>
                </div>
            </aside>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col min-w-0">
                <Header />
                <main className="flex-1 overflow-hidden relative">
                    {children}
                </main>
            </div>
        </div>
    );
}
