import { create } from 'zustand';

export interface Market {
  id: string;
  name: string;
  fundingRate: number;
  fundingRate8h: number;
  predictedRate: number;
  longOpenInterest: number;
  shortOpenInterest: number;
  markPrice: number;
  indexPrice: number;
}

export interface Position {
  id: string;
  marketId: string;
  marketName: string;
  isLong: boolean;
  size: number;
  entryRate: number;
  currentRate: number;
  collateral: number;
  pnl: number;
  isOpen: boolean;
  entryTimestamp: number;
}

interface FundingXStore {
  // Connection
  isConnected: boolean;
  address: string | null;
  setConnected: (connected: boolean, address?: string) => void;

  // Markets
  markets: Market[];
  selectedMarket: Market | null;
  setMarkets: (markets: Market[]) => void;
  setSelectedMarket: (market: Market | null) => void;

  // Positions
  positions: Position[];
  addPosition: (position: Position) => void;
  updatePosition: (id: string, updates: Partial<Position>) => void;
  closePosition: (id: string) => void;

  // Collateral
  userCollateral: number;
  setUserCollateral: (amount: number) => void;
  depositCollateral: (amount: number) => void;
  withdrawCollateral: (amount: number) => void;

  // UI State
  selectedTab: 'trade' | 'positions' | 'history';
  setSelectedTab: (tab: 'trade' | 'positions' | 'history') => void;

  // Trading
  tradeSize: string;
  setTradeSize: (size: string) => void;
  isLong: boolean;
  setIsLong: (isLong: boolean) => void;
}

export const useFundingXStore = create<FundingXStore>((set) => ({
  // Connection
  isConnected: false,
  address: null,
  setConnected: (connected, address) => set({ isConnected: connected, address: address || null }),

  // Markets
  markets: [],
  selectedMarket: null,
  setMarkets: (markets) => set({ markets }),
  setSelectedMarket: (market) => set({ selectedMarket: market }),

  // Positions
  positions: [],
  addPosition: (position) => set((state) => ({ positions: [...state.positions, position] })),
  updatePosition: (id, updates) => set((state) => ({
    positions: state.positions.map((p) =>
      p.id === id ? { ...p, ...updates } : p
    ),
  })),
  closePosition: (id) => set((state) => ({
    positions: state.positions.map((p) =>
      p.id === id ? { ...p, isOpen: false } : p
    ),
  })),

  // Collateral
  userCollateral: 0,
  setUserCollateral: (amount) => set({ userCollateral: amount }),
  depositCollateral: (amount) => set((state) => ({ userCollateral: state.userCollateral + amount })),
  withdrawCollateral: (amount) => set((state) => ({ userCollateral: Math.max(0, state.userCollateral - amount) })),

  // UI State
  selectedTab: 'trade',
  setSelectedTab: (tab) => set({ selectedTab: tab }),

  // Trading
  tradeSize: '',
  setTradeSize: (size) => set({ tradeSize: size }),
  isLong: true,
  setIsLong: (isLong) => set({ isLong }),
}));
