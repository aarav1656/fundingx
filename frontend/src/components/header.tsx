'use client';

import { useAccount, useConnect, useDisconnect } from '@starknet-react/core';
import { useEffect } from 'react';
import { useFundingXStore } from '@/lib/store';
import { shortenAddress, formatUSD } from '@/lib/utils';
import { Wallet, LogOut, Zap, Globe, Github } from 'lucide-react';

export function Header() {
  const { address, isConnected } = useAccount();
  const { connect, connectors } = useConnect();
  const { disconnect } = useDisconnect();
  const { setConnected, userCollateral } = useFundingXStore();

  useEffect(() => {
    setConnected(isConnected ?? false, address ?? undefined);
  }, [isConnected, address, setConnected]);

  return (
    <header className="h-12 border-b border-[#1a1a1f] bg-[#0a0a0f] flex items-center justify-between px-4 sticky top-0 z-50">
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2 group cursor-pointer">
          <div className="relative">
            <Zap className="w-5 h-5 text-emerald-500 fill-emerald-500/10 group-hover:scale-110 transition-transform" />
            <div className="absolute inset-0 bg-emerald-500/20 blur-lg rounded-full animate-pulse" />
          </div>
          <span className="font-bold text-sm tracking-tight text-zinc-100">FUNDING<span className="text-emerald-500">X</span></span>
        </div>

        <nav className="hidden md:flex items-center gap-1">
          {['Trade', 'Portfolio', 'Analytics'].map((item) => (
            <button
              key={item}
              className="px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-zinc-500 hover:text-zinc-200 transition-colors rounded hover:bg-white/5"
            >
              {item}
            </button>
          ))}
        </nav>
      </div>

      <div className="flex items-center gap-4">
        {/* System Status */}
        <div className="hidden lg:flex items-center gap-4 border-l border-[#1a1a1f] pl-4">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-tighter">Chain: Starknet</span>
          </div>
          <div className="flex items-center gap-2">
            <Globe className="w-3 h-3 text-zinc-500" />
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-tighter">Latency: 12ms</span>
          </div>
        </div>

        {/* Wallet Section */}
        <div className="flex items-center gap-2 ml-2">
          {isConnected ? (
            <>
              <div className="flex flex-col items-end mr-2">
                <span className="text-[9px] font-bold text-zinc-500 uppercase leading-none">Collateral</span>
                <span className="text-xs font-mono text-emerald-400 font-bold leading-tight">{formatUSD(userCollateral)}</span>
              </div>
              <div className="h-8 w-px bg-[#1a1a1f]" />
              <button
                onClick={() => disconnect()}
                className="flex items-center gap-2 px-3 py-1.5 bg-[#111116] border border-[#1a1a1f] rounded text-[11px] font-bold text-zinc-300 hover:border-zinc-500 transition-all active:scale-95"
              >
                {shortenAddress(address || '')}
                <LogOut className="w-3 h-3" />
              </button>
            </>
          ) : (
            <div className="flex gap-1">
              {connectors.map((connector) => (
                <button
                  key={connector.id}
                  onClick={() => connect({ connector })}
                  className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500 text-black rounded text-[11px] font-bold hover:bg-emerald-400 transition-all active:scale-95"
                >
                  <Wallet className="w-3 h-3" />
                  {connector.name}
                </button>
              ))}
            </div>
          )}
        </div>

        <a href="https://github.com" target="_blank" rel="noreferrer" className="p-2 text-zinc-500 hover:text-zinc-200 transition-colors border-l border-[#1a1a1f] pl-4">
          <Github className="w-4 h-4" />
        </a>
      </div>
    </header>
  );
}
