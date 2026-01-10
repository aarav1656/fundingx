import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatNumber(value: number, decimals: number = 2): string {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function formatUSD(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatPercent(value: number, showSign: boolean = true): string {
  const sign = showSign && value >= 0 ? '+' : '';
  return `${sign}${value.toFixed(4)}%`;
}

export function shortenAddress(address: string): string {
  if (!address) return '';
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export function timeAgo(timestamp: number): string {
  const seconds = Math.floor((Date.now() - timestamp) / 1000);

  if (seconds < 60) return `${seconds}s ago`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
}

export function calculatePnL(
  size: number,
  entryRate: number,
  currentRate: number,
  isLong: boolean
): number {
  const rateDiff = currentRate - entryRate;
  // Long YU profits when actual rates exceed implied entry rate
  // Short YU profits when actual rates are below implied entry rate
  if (isLong) {
    return size * rateDiff;
  } else {
    return size * -rateDiff;
  }
}

export function calculateRequiredMargin(size: number, marginRate: number = 0.1): number {
  return size * marginRate;
}

export function isLiquidatable(
  collateral: number,
  pnl: number,
  maintenanceMarginRate: number = 0.05,
  size: number
): boolean {
  const maintenanceMargin = size * maintenanceMarginRate;
  return collateral + pnl < maintenanceMargin;
}
