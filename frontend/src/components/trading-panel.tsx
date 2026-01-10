'use client';

import { useState } from 'react';
import { useAccount } from '@starknet-react/core';
import { useFundingXStore } from '@/lib/store';
import { useFundingContract } from '@/hooks/use-funding-contract';
import { formatPercent, formatUSD, calculateRequiredMargin } from '@/lib/utils';
import { ArrowUpRight, ArrowDownRight, AlertCircle, Info, Loader2, Wallet } from 'lucide-react';

export function TradingPanel() {
  const { isConnected } = useAccount();
  const {
    selectedMarket,
    userCollateral,
    isLong,
    setIsLong,
    tradeSize,
    setTradeSize,
    addPosition,
  } = useFundingXStore();

  const { openPosition, isPending } = useFundingContract();

  const [error, setError] = useState<string | null>(null);

  const size = parseFloat(tradeSize) || 0;
  const requiredMargin = calculateRequiredMargin(size, 0.1); // 10% initial margin
  const hasEnoughCollateral = userCollateral >= requiredMargin;
  const impliedRate = selectedMarket?.fundingRate || 0;

  const handleTrade = async () => {
    if (!selectedMarket || !isConnected || size <= 0) return;

    setError(null);

    try {
      // Use bigint for contract calls (assuming 18 decimals for simplicity or fetching from market)
      const amountBigInt = BigInt(Math.floor(size * 1e18));

      const result = await openPosition(
        selectedMarket.id,
        amountBigInt,
        isLong
      );

      if (result?.transaction_hash) {
        // Success handled by Starknet provider/hooks UI if needed
        // Or we can add a position to local store for optimistic UI
        addPosition({
          id: `pending-${Date.now()}`,
          marketId: selectedMarket.id,
          marketName: selectedMarket.name,
          isLong,
          size,
          entryRate: impliedRate,
          currentRate: impliedRate,
          collateral: requiredMargin,
          pnl: 0,
          isOpen: true,
          entryTimestamp: Date.now(),
        });
      }
    } catch (err: any) {
      console.error('Trade failed:', err);
      setError(err.message || 'Transaction failed');
    }
  };

  const presetSizes = [100, 500, 1000];

  return (
    <div className="flex flex-col h-full bg-[#0a0a0f]">
      {/* Header / Tabs */}
      <div className="flex border-b border-[#1a1a1f]">
        <button
          onClick={() => setIsLong(true)}
          className={`flex-1 py-3 text-sm font-medium transition-colors border-b-2 ${isLong
            ? 'text-emerald-400 border-emerald-500 bg-emerald-500/5'
            : 'text-zinc-500 border-transparent hover:text-zinc-300'
            }`}
        >
          Long YU
        </button>
        <button
          onClick={() => setIsLong(false)}
          className={`flex-1 py-3 text-sm font-medium transition-colors border-b-2 ${!isLong
            ? 'text-red-400 border-red-500 bg-red-500/5'
            : 'text-zinc-500 border-transparent hover:text-zinc-300'
            }`}
        >
          Short YU
        </button>
      </div>

      <div className="p-4 space-y-4 overflow-y-auto flex-1">
        {/* Market Info */}
        <div className="flex justify-between items-center text-sm">
          <span className="text-zinc-400">Entry Rate</span>
          <span className={`font-mono ${impliedRate >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
            {formatPercent(impliedRate)}
          </span>
        </div>

        {/* Input Area */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs text-zinc-500">
            <span>Amount (USDC)</span>
            <div className="flex items-center gap-1">
              <Wallet className="w-3 h-3" />
              <span>{formatUSD(userCollateral)}</span>
            </div>
          </div>

          <div className="relative">
            <input
              type="number"
              value={tradeSize}
              onChange={(e) => setTradeSize(e.target.value)}
              placeholder="0.00"
              className="w-full pl-3 pr-12 py-2 bg-[#111116] border border-[#2a2a38] rounded-lg text-white text-sm focus:outline-none focus:border-zinc-600 transition-colors"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-zinc-500">
              USDC
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {presetSizes.map((preset) => (
              <button
                key={preset}
                onClick={() => setTradeSize(preset.toString())}
                className="py-1 text-xs text-zinc-400 hover:text-white bg-[#111116] border border-[#2a2a38] hover:border-zinc-600 rounded transition-all"
              >
                ${preset}
              </button>
            ))}
          </div>
        </div>

        {/* Leverage & Margin Info */}
        <div className="p-3 bg-[#111116] rounded-lg space-y-2 text-xs border border-[#1a1a1f]">
          <div className="flex justify-between">
            <span className="text-zinc-500">Leverage</span>
            <span className="text-zinc-300">10x</span>
          </div>
          <div className="flex justify-between">
            <span className="text-zinc-500">Est. Liquidation Price</span>
            <span className="text-orange-400 text-right">
              {/* Simplified for demo - usually a rate */}
              {isLong ? '< 0.05%' : '> 0.15%'} margin
            </span>
          </div>
          <div className="border-t border-[#2a2a38] my-1" />
          <div className="flex justify-between font-medium">
            <span className="text-zinc-400">Margin Required</span>
            <span className="text-zinc-200">{formatUSD(requiredMargin)}</span>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="flex items-start gap-2 p-2 bg-red-500/10 rounded border border-red-500/20 text-red-400 text-xs">
            <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Submit Button */}
        <button
          onClick={handleTrade}
          disabled={isPending || !selectedMarket || !isConnected || size <= 0 || !hasEnoughCollateral}
          className={`w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all duration-300 border shadow-lg ${isLong
              ? 'bg-emerald-500/20 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/30 shadow-emerald-500/10'
              : 'bg-red-500/20 border-red-500/30 text-red-400 hover:bg-red-500/30 shadow-red-500/10'
            } ${isPending || !selectedMarket || !isConnected || size <= 0 || !hasEnoughCollateral ? 'opacity-50 cursor-not-allowed' : 'hover:scale-[1.02] active:scale-[0.98]'}`}
        >
          {isPending ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Processing...
            </>
          ) : !isConnected ? (
            'Connect Wallet'
          ) : !selectedMarket ? (
            'Select Market'
          ) : size <= 0 ? (
            'Enter Amount'
          ) : !hasEnoughCollateral ? (
            'Insufficient Collateral'
          ) : (
            `Open ${isLong ? 'Long' : 'Short'}`
          )}
        </button>
      </div>
    </div>
  );
}
