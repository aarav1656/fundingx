// Extended API Integration for Funding Rate Data
// API Docs: https://api.docs.extended.exchange

const MAINNET_API_BASE = 'https://api.starknet.extended.exchange/api/v1';
const TESTNET_API_BASE = 'https://api.starknet.sepolia.extended.exchange/api/v1';

const API_BASE = process.env.NEXT_PUBLIC_USE_TESTNET === 'true'
  ? TESTNET_API_BASE
  : MAINNET_API_BASE;

export interface MarketInfo {
  name: string;
  type: string;
  minQuantity: string;
  maxQuantity: string;
  quantityPrecision: number;
  pricePrecision: number;
  tickSize: string;
}

export interface MarketStats {
  market: string;
  fundingRate: string;
  fundingRateHourly: string;
  nextFundingTime: number;
  markPrice: string;
  indexPrice: string;
  openInterest: string;
  volume24h: string;
  high24h: string;
  low24h: string;
}

export interface FundingRateHistory {
  market: string;
  fundingRate: string;
  timestamp: number;
}

// Fetch all markets
export async function fetchMarkets(): Promise<MarketInfo[]> {
  try {
    const response = await fetch(`${API_BASE}/info/markets`, {
      headers: {
        'User-Agent': 'FundingX/1.0',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch markets: ${response.status}`);
    }

    const data = await response.json();
    return data.data || [];
  } catch (error) {
    console.error('Error fetching markets:', error);
    return [];
  }
}

// Fetch market statistics including funding rate
// Uses local API proxy to avoid CORS issues
export async function fetchMarketStats(market: string): Promise<MarketStats | null> {
  try {
    // Use local API route to proxy the request (avoids CORS)
    const response = await fetch(`/api/markets?market=${encodeURIComponent(market)}`);

    if (!response.ok) {
      throw new Error(`Failed to fetch market stats: ${response.status}`);
    }

    const data = await response.json();
    return data.data;
  } catch (error) {
    console.error(`Error fetching stats for ${market}:`, error);
    return null;
  }
}

// Fetch funding rate history
export async function fetchFundingHistory(
  market: string,
  limit: number = 100
): Promise<FundingRateHistory[]> {
  try {
    const response = await fetch(
      `${API_BASE}/info/${market}/funding?limit=${limit}`,
      {
        headers: {
          'User-Agent': 'FundingX/1.0',
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Failed to fetch funding history: ${response.status}`);
    }

    const data = await response.json();
    return data.data || [];
  } catch (error) {
    console.error(`Error fetching funding history for ${market}:`, error);
    return [];
  }
}

// Fetch multiple market stats at once
export async function fetchAllMarketStats(markets: string[]): Promise<Map<string, MarketStats>> {
  const statsMap = new Map<string, MarketStats>();

  await Promise.all(
    markets.map(async (market) => {
      const stats = await fetchMarketStats(market);
      if (stats) {
        statsMap.set(market, stats);
      }
    })
  );

  return statsMap;
}

// Convert Extended funding rate to percentage
export function fundingRateToPercent(rate: string): number {
  return parseFloat(rate) * 100;
}

// Calculate annualized funding rate (hourly rate * 24 * 365)
export function annualizedFundingRate(hourlyRate: number): number {
  return hourlyRate * 24 * 365;
}

// Format funding rate for display
export function formatFundingRate(rate: number): string {
  const sign = rate >= 0 ? '+' : '';
  return `${sign}${rate.toFixed(4)}%`;
}

// Calculate implied rate based on open interest imbalance
export function calculateImpliedRate(
  longOI: number,
  shortOI: number,
  currentRate: number
): number {
  const totalOI = longOI + shortOI;
  if (totalOI === 0) return currentRate;

  const imbalance = (longOI - shortOI) / totalOI;
  // Implied rate adjusts based on OI imbalance
  return currentRate * (1 + imbalance * 0.1);
}

// WebSocket connection for real-time funding rates
export class FundingRateStream {
  private ws: WebSocket | null = null;
  private market: string;
  private onUpdate: (rate: FundingRateHistory) => void;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;

  constructor(market: string, onUpdate: (rate: FundingRateHistory) => void) {
    this.market = market;
    this.onUpdate = onUpdate;
  }

  connect() {
    const wsUrl = process.env.NEXT_PUBLIC_USE_TESTNET === 'true'
      ? `wss://api.starknet.sepolia.extended.exchange/stream.extended.exchange/v1/funding/${this.market}`
      : `wss://api.starknet.extended.exchange/stream.extended.exchange/v1/funding/${this.market}`;

    this.ws = new WebSocket(wsUrl);

    this.ws.onopen = () => {
      console.log(`Funding rate stream connected for ${this.market}`);
      this.reconnectAttempts = 0;
    };

    this.ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'funding') {
          this.onUpdate({
            market: this.market,
            fundingRate: data.fundingRate,
            timestamp: data.timestamp,
          });
        }
      } catch (error) {
        console.error('Error parsing funding rate:', error);
      }
    };

    this.ws.onerror = (error) => {
      console.error('WebSocket error:', error);
    };

    this.ws.onclose = () => {
      console.log(`Funding rate stream closed for ${this.market}`);
      this.attemptReconnect();
    };
  }

  private attemptReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts), 30000);
      console.log(`Reconnecting in ${delay}ms (attempt ${this.reconnectAttempts})`);
      setTimeout(() => this.connect(), delay);
    }
  }

  disconnect() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }
}

// Top funding rate markets for trading
export const TOP_MARKETS = [
  'BTC-USD',
  'ETH-USD',
  'SOL-USD',
  'HYPE-USD',
  'XRP-USD',
  'DOGE-USD',
  'SUI-USD',
  'AVAX-USD',
  'LINK-USD',
  'ARB-USD',
];
