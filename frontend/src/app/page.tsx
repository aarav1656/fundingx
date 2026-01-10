'use client';

import { MarketSelector } from '@/components/market-selector';
import { TradingPanel } from '@/components/trading-panel';
import { PositionsPanel } from '@/components/positions-panel';
import { ChartView } from '@/components/chart-view';
import { OrderBook } from '@/components/order-book';

export default function Home() {
  return (
    <div className="flex h-full flex-col bg-[#050505]">
      {/* Secondary Header / Toolbar */}
      <div className="h-10 border-b border-[#1a1a1f] flex items-center bg-[#0d0d12] flex-shrink-0">
        <MarketSelector />
        <div className="flex-1" />
      </div>

      {/* Main Dashboard Grid */}
      <div className="flex flex-1 overflow-hidden">
        {/* Main Area: Chart Top, Positions Bottom */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Chart View */}
          <div className="flex-1 relative border-r border-[#1a1a1f]">
            <ChartView />
          </div>

          {/* Bottom Panel: Positions & History */}
          <div className="h-72 border-t border-r border-[#1a1a1f] bg-[#0a0a0f] flex-shrink-0">
            <PositionsPanel />
          </div>
        </div>

        {/* Sidebar Area: Fixed width */}
        <div className="w-[300px] flex flex-col bg-[#0a0a0f] flex-shrink-0">
          {/* Top: Order Book */}
          <div className="h-1/2 border-b border-[#1a1a1f] flex-shrink-0">
            <OrderBook />
          </div>

          {/* Bottom: Trading Form */}
          <div className="flex-1 overflow-y-auto custom-scrollbar">
            <TradingPanel />
          </div>
        </div>
      </div>
    </div>
  );
}
