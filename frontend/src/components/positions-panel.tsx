'use client';

import { useFundingXStore } from '@/lib/store';
import { formatUSD, formatPercent, calculatePnL } from '@/lib/utils';
import { X, TrendingUp, TrendingDown, Clock } from 'lucide-react';

export function PositionsPanel() {
  const { positions, selectedMarket, closePosition } = useFundingXStore();

  const openPositions = positions.filter((p) => p.isOpen);

  return (
    <div className="h-full flex flex-col bg-[#0a0a0f]">
      <div className="flex items-center px-4 h-10 border-b border-[#1a1a1f] bg-[#0d0d12] gap-6">
        <button className="text-[10px] font-bold text-zinc-200 uppercase tracking-wider border-b-2 border-emerald-500 h-full flex items-center mt-[2px]">Positions ({openPositions.length})</button>
        <button className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider hover:text-zinc-300 transition-colors h-full flex items-center">Open Orders (0)</button>
        <button className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider hover:text-zinc-300 transition-colors h-full flex items-center">Trade History</button>
      </div>

      <div className="flex-1 overflow-auto custom-scrollbar">
        {openPositions.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-zinc-600">
            <BarChartIcon className="w-8 h-8 mb-2 opacity-20" />
            <span className="text-xs font-bold uppercase tracking-widest opacity-50">No Active Positions</span>
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr>
                <th className="table-head">Market</th>
                <th className="table-head text-right">Size</th>
                <th className="table-head text-right">Entry Rate</th>
                <th className="table-head text-right">Mark Rate</th>
                <th className="table-head text-right">PnL</th>
                <th className="table-head text-right">Collateral</th>
                <th className="table-head text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1a1a1f]">
              {openPositions.map((position) => {
                const currentRate = selectedMarket?.fundingRate || position.currentRate;
                const pnl = calculatePnL(position.size, position.entryRate, currentRate, position.isLong);
                const pnlPercent = (pnl / position.collateral) * 100;

                return (
                  <tr key={position.id} className="hover:bg-white/[0.02] transition-colors group">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <div className={`p-1 rounded ${position.isLong ? 'bg-emerald-500/10' : 'bg-red-500/10'}`}>
                          {position.isLong ? (
                            <TrendingUp className="w-3 h-3 text-emerald-400" />
                          ) : (
                            <TrendingDown className="w-3 h-3 text-red-400" />
                          )}
                        </div>
                        <div className="flex flex-col">
                          <span className="text-xs font-bold text-zinc-100">{position.marketName}</span>
                          <span className={`text-[9px] font-bold uppercase tracking-tighter ${position.isLong ? 'text-emerald-500' : 'text-red-500'}`}>
                            {position.isLong ? 'Long YU' : 'Short YU'}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs text-zinc-300">
                      {formatUSD(position.size)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs text-zinc-500">
                      {formatPercent(position.entryRate)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <span className={`font-mono text-xs ${currentRate >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                        {formatPercent(currentRate)}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex flex-col items-end">
                        <span className={`font-mono text-xs font-bold ${pnl >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                          {pnl >= 0 ? '+' : ''}{formatUSD(pnl)}
                        </span>
                        <span className={`text-[9px] font-bold ${pnlPercent >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                          {pnlPercent >= 0 ? '+' : ''}{pnlPercent.toFixed(2)}%
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex flex-col items-end">
                        <span className="text-xs text-zinc-300 font-mono">{formatUSD(position.collateral)}</span>
                        <div className="w-16 h-1 bg-[#1a1a1f] rounded-full mt-1 overflow-hidden">
                          <div className="h-full bg-emerald-500 w-[70%]" />
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => closePosition(position.id)}
                        className="p-1.5 bg-[#1a1a1f] hover:bg-red-500/20 hover:text-red-400 rounded transition-all group-hover:scale-105"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

function BarChartIcon({ className }: { className?: string }) {
  return (
    <div className={className}>
      <TrendingUp size={32} />
    </div>
  );
}
