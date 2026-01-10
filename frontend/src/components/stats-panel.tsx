'use client';

import { useFundingXStore } from '@/lib/store';
import { formatUSD, formatPercent, formatNumber } from '@/lib/utils';
import { annualizedFundingRate } from '@/lib/extended-api';
import { TrendingUp, TrendingDown, Activity, DollarSign, Clock, BarChart3 } from 'lucide-react';

export function StatsPanel() {
  const { selectedMarket, positions } = useFundingXStore();

  const openPositions = positions.filter((p) => p.isOpen);
  const totalLongSize = openPositions.filter((p) => p.isLong).reduce((sum, p) => sum + p.size, 0);
  const totalShortSize = openPositions.filter((p) => !p.isLong).reduce((sum, p) => sum + p.size, 0);

  const fundingRate = selectedMarket?.fundingRate || 0;
  const annualizedRate = annualizedFundingRate(fundingRate);

  const stats = [
    {
      label: 'Current Funding Rate',
      value: formatPercent(fundingRate) + ' / hr',
      subValue: `${formatPercent(fundingRate * 8)} / 8hr`,
      icon: Activity,
      color: fundingRate >= 0 ? 'text-emerald-400' : 'text-red-400',
      bgColor: fundingRate >= 0 ? 'bg-emerald-500/10' : 'bg-red-500/10',
    },
    {
      label: 'Annualized Rate',
      value: formatPercent(annualizedRate),
      subValue: 'Based on current rate',
      icon: TrendingUp,
      color: annualizedRate >= 0 ? 'text-emerald-400' : 'text-red-400',
      bgColor: annualizedRate >= 0 ? 'bg-emerald-500/10' : 'bg-red-500/10',
    },
    {
      label: 'Long Open Interest',
      value: formatUSD(selectedMarket?.longOpenInterest || 0),
      subValue: 'Total long exposure',
      icon: TrendingUp,
      color: 'text-emerald-400',
      bgColor: 'bg-emerald-500/10',
    },
    {
      label: 'Short Open Interest',
      value: formatUSD(selectedMarket?.shortOpenInterest || 0),
      subValue: 'Total short exposure',
      icon: TrendingDown,
      color: 'text-red-400',
      bgColor: 'bg-red-500/10',
    },
  ];

  return (
    <div className="space-y-4">
      {/* Market Stats */}
      <div className="bg-[#111118] rounded-2xl border border-[#2a2a38] p-4">
        <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-emerald-400" />
          Market Stats
        </h3>
        <div className="space-y-4">
          {stats.map((stat, index) => (
            <div key={index} className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                <stat.icon className={`w-4 h-4 ${stat.color}`} />
              </div>
              <div className="flex-1">
                <div className="text-xs text-zinc-500">{stat.label}</div>
                <div className={`font-semibold ${stat.color}`}>{stat.value}</div>
                <div className="text-xs text-zinc-600">{stat.subValue}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Your Stats */}
      <div className="bg-[#111118] rounded-2xl border border-[#2a2a38] p-4">
        <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
          <DollarSign className="w-5 h-5 text-blue-400" />
          Your Stats
        </h3>
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-zinc-400 text-sm">Open Positions</span>
            <span className="text-white font-medium">{openPositions.length}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-zinc-400 text-sm">Total Long Size</span>
            <span className="text-emerald-400 font-medium">{formatUSD(totalLongSize)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-zinc-400 text-sm">Total Short Size</span>
            <span className="text-red-400 font-medium">{formatUSD(totalShortSize)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-zinc-400 text-sm">Net Exposure</span>
            <span className={`font-medium ${totalLongSize - totalShortSize >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
              {formatUSD(totalLongSize - totalShortSize)}
            </span>
          </div>
        </div>
      </div>

      {/* How It Works */}
      <div className="bg-[#111118] rounded-2xl border border-[#2a2a38] p-4">
        <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
          <Clock className="w-5 h-5 text-purple-400" />
          How It Works
        </h3>
        <div className="space-y-3 text-sm text-zinc-400">
          <div className="flex gap-3">
            <div className="w-6 h-6 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 text-xs font-bold flex-shrink-0">
              1
            </div>
            <p>Choose a market and direction (Long or Short YU)</p>
          </div>
          <div className="flex gap-3">
            <div className="w-6 h-6 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 text-xs font-bold flex-shrink-0">
              2
            </div>
            <p>Deposit collateral and open your position at the current implied rate</p>
          </div>
          <div className="flex gap-3">
            <div className="w-6 h-6 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 text-xs font-bold flex-shrink-0">
              3
            </div>
            <p>Long YU profits when actual funding rates exceed your entry rate</p>
          </div>
          <div className="flex gap-3">
            <div className="w-6 h-6 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 text-xs font-bold flex-shrink-0">
              4
            </div>
            <p>Close anytime to realize your P&L based on rate movement</p>
          </div>
        </div>
      </div>
    </div>
  );
}
