'use client';

import { useEffect, useState } from 'react';
import { useFundingXStore, Market } from '@/lib/store';
import { fetchMarketStats, TOP_MARKETS, fundingRateToPercent } from '@/lib/extended-api';
import { formatPercent } from '@/lib/utils';
import { ChevronDown, Search, BarChart3, Clock } from 'lucide-react';

export function MarketSelector() {
  const { markets, selectedMarket, setMarkets, setSelectedMarket } = useFundingXStore();
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadMarkets() {
      setIsLoading(true);
      const marketData: Market[] = [];

      for (const marketName of TOP_MARKETS) {
        try {
          const stats = await fetchMarketStats(marketName);
          if (stats) {
            marketData.push({
              id: marketName,
              name: marketName,
              fundingRate: fundingRateToPercent(stats.fundingRate || '0'),
              fundingRate8h: fundingRateToPercent(stats.fundingRate || '0') * 8,
              predictedRate: fundingRateToPercent(stats.fundingRate || '0'),
              longOpenInterest: parseFloat(stats.openInterest || '0'),
              shortOpenInterest: parseFloat(stats.openInterest || '0') * 0.9,
              markPrice: parseFloat(stats.markPrice || '0'),
              indexPrice: parseFloat(stats.indexPrice || '0'),
            });
          }
        } catch (error) {
          console.error(`Error loading ${marketName}:`, error);
        }
      }

      setMarkets(marketData);
      if (marketData.length > 0 && !selectedMarket) {
        setSelectedMarket(marketData[0]);
      }
      setIsLoading(false);
    }

    loadMarkets();
    const interval = setInterval(loadMarkets, 60000); // 1 minute
    return () => clearInterval(interval);
  }, [setMarkets, setSelectedMarket, selectedMarket]);

  const filteredMarkets = markets.filter((m) =>
    m.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex items-center h-full">
      <div className="relative h-full flex items-center">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-3 px-4 h-full hover:bg-white/[0.03] transition-colors group"
        >
          <div className="w-6 h-6 bg-zinc-800 rounded flex items-center justify-center">
            <BarChart3 className="w-3.5 h-3.5 text-zinc-400 group-hover:text-emerald-400 transition-colors" />
          </div>

          {selectedMarket ? (
            <div className="flex flex-col items-start leading-none">
              <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-tight">Market</span>
              <div className="flex items-center gap-1">
                <span className="text-sm font-bold text-zinc-100">{selectedMarket.name}</span>
                <ChevronDown className={`w-3 h-3 text-zinc-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
              </div>
            </div>
          ) : (
            <span className="text-sm font-bold text-zinc-500">Select Market</span>
          )}
        </button>

        {isOpen && (
          <div className="absolute top-[calc(100%+8px)] left-0 w-80 glass-card rounded-lg shadow-2xl z-[100] border border-[#1a1a1f] overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
            <div className="p-2">
              <div className="relative mb-2">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-500" />
                <input
                  type="text"
                  placeholder="Search asset..."
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-4 py-1.5 bg-[#050505] border border-[#1a1a1f] rounded text-xs text-zinc-100 focus:outline-none focus:border-zinc-700"
                />
              </div>

              <div className="grid grid-cols-2 text-[9px] uppercase font-bold text-zinc-600 px-2 py-1">
                <span>Market / Price</span>
                <span className="text-right">Funding</span>
              </div>

              <div className="max-h-[300px] overflow-y-auto custom-scrollbar">
                {filteredMarkets.map((market) => (
                  <button
                    key={market.id}
                    onClick={() => {
                      setSelectedMarket(market);
                      setIsOpen(false);
                      setSearchQuery('');
                    }}
                    className={`w-full flex items-center justify-between px-2 py-2 hover:bg-white/[0.05] rounded transition-colors ${selectedMarket?.id === market.id ? 'bg-white/[0.03]' : ''
                      }`}
                  >
                    <div className="flex flex-col items-start">
                      <span className="text-xs font-bold text-zinc-200">{market.name}</span>
                      <span className="text-[10px] text-zinc-500">${market.markPrice.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
                    </div>
                    <div className="flex flex-col items-end">
                      <span className={`text-[10px] font-bold ${market.fundingRate >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                        {formatPercent(market.fundingRate)}
                      </span>
                      <span className="text-[9px] text-zinc-600">8h: {formatPercent(market.fundingRate * 8)}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Stats ticker in header */}
      {selectedMarket && (
        <div className="hidden lg:flex items-center gap-6 border-l border-[#1a1a1f] ml-4 pl-6 h-full text-[11px]">
          <div className="flex flex-col h-full justify-center">
            <span className="text-zinc-500 font-bold uppercase tracking-tighter leading-none mb-1">Index Price</span>
            <span className="font-mono text-zinc-200 leading-none">${selectedMarket.indexPrice.toLocaleString()}</span>
          </div>
          <div className="flex flex-col h-full justify-center">
            <span className="text-zinc-500 font-bold uppercase tracking-tighter leading-none mb-1">24h Volume</span>
            <span className="font-mono text-zinc-200 leading-none">$1.24M</span>
          </div>
          <div className="flex flex-col h-full justify-center">
            <span className="text-zinc-500 font-bold uppercase tracking-tighter leading-none mb-1">Next Settlement</span>
            <div className="flex items-center gap-1.5 font-mono text-emerald-400 leading-none">
              <Clock className="w-3 h-3" />
              <span>00:42:15</span>
            </div>
          </div>
          <div className="flex flex-col h-full justify-center pr-4">
            <span className="text-zinc-500 font-bold uppercase tracking-tighter leading-none mb-1">Spread</span>
            <span className="font-mono text-zinc-200 leading-none">0.01%</span>
          </div>
        </div>
      )}
    </div>
  );
}
