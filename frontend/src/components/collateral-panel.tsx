'use client';

import { useState } from 'react';
import { useAccount } from '@starknet-react/core';
import { useFundingXStore } from '@/lib/store';
import { formatUSD } from '@/lib/utils';
import { ArrowDownToLine, ArrowUpFromLine, Loader2 } from 'lucide-react';

export function CollateralPanel() {
  const { isConnected } = useAccount();
  const { userCollateral, depositCollateral, withdrawCollateral } = useFundingXStore();
  const [activeTab, setActiveTab] = useState<'deposit' | 'withdraw'>('deposit');
  const [amount, setAmount] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleAction = async () => {
    const value = parseFloat(amount);
    if (!value || value <= 0) return;

    setIsProcessing(true);

    try {
      // Simulate transaction
      await new Promise((resolve) => setTimeout(resolve, 1500));

      if (activeTab === 'deposit') {
        depositCollateral(value);
      } else {
        withdrawCollateral(value);
      }

      setAmount('');
    } catch (error) {
      console.error(error);
    } finally {
      setIsProcessing(false);
    }
  };

  const presets = [100, 500, 1000, 5000];

  return (
    <div className="bg-[#111118] rounded-2xl border border-[#2a2a38] overflow-hidden">
      {/* Tabs */}
      <div className="grid grid-cols-2 p-1 m-4 bg-[#0a0a0f] rounded-xl">
        <button
          onClick={() => setActiveTab('deposit')}
          className={`flex items-center justify-center gap-2 py-2.5 rounded-lg font-medium text-sm transition-all ${
            activeTab === 'deposit'
              ? 'bg-emerald-500 text-white'
              : 'text-zinc-400 hover:text-white'
          }`}
        >
          <ArrowDownToLine className="w-4 h-4" />
          Deposit
        </button>
        <button
          onClick={() => setActiveTab('withdraw')}
          className={`flex items-center justify-center gap-2 py-2.5 rounded-lg font-medium text-sm transition-all ${
            activeTab === 'withdraw'
              ? 'bg-blue-500 text-white'
              : 'text-zinc-400 hover:text-white'
          }`}
        >
          <ArrowUpFromLine className="w-4 h-4" />
          Withdraw
        </button>
      </div>

      <div className="px-4 pb-4 space-y-4">
        {/* Balance Display */}
        <div className="p-3 bg-[#0a0a0f] rounded-xl">
          <div className="text-xs text-zinc-500 mb-1">Available Balance</div>
          <div className="text-2xl font-bold text-white">{formatUSD(userCollateral)}</div>
        </div>

        {/* Amount Input */}
        <div className="space-y-2">
          <label className="text-sm text-zinc-400">
            Amount (USDC)
          </label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            className="w-full px-4 py-3 bg-[#0a0a0f] border border-[#2a2a38] rounded-xl text-white font-medium focus:outline-none focus:border-emerald-500"
          />
          <div className="flex gap-2">
            {presets.map((preset) => (
              <button
                key={preset}
                onClick={() => setAmount(preset.toString())}
                className="flex-1 py-2 text-xs text-zinc-400 hover:text-white bg-[#0a0a0f] hover:bg-[#16161f] border border-[#2a2a38] rounded-lg transition-colors"
              >
                ${preset}
              </button>
            ))}
          </div>
        </div>

        {/* Action Button */}
        <button
          onClick={handleAction}
          disabled={!isConnected || !amount || parseFloat(amount) <= 0 || isProcessing}
          className={`w-full py-3 rounded-xl font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
            activeTab === 'deposit'
              ? 'bg-emerald-500 hover:bg-emerald-600 text-white'
              : 'bg-blue-500 hover:bg-blue-600 text-white'
          }`}
        >
          {isProcessing ? (
            <span className="flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              Processing...
            </span>
          ) : !isConnected ? (
            'Connect Wallet'
          ) : (
            `${activeTab === 'deposit' ? 'Deposit' : 'Withdraw'} USDC`
          )}
        </button>

        {/* Info */}
        <p className="text-xs text-zinc-500 text-center">
          {activeTab === 'deposit'
            ? 'Deposit USDC as collateral for trading positions'
            : 'Withdraw available USDC (locked collateral excluded)'}
        </p>
      </div>
    </div>
  );
}
