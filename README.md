# FundingX - Funding Rate Speculation Platform

A novel DeFi protocol on Starknet that enables users to speculate on perpetual futures funding rates through tokenized positions (Yield Units).

## Overview

FundingX introduces a new primitive for funding rate trading. Instead of holding perpetual positions and being exposed to price movements, users can directly trade funding rate expectations through Long and Short Yield Units (YU tokens).

### Value Proposition

- **Pure Funding Rate Exposure**: Trade funding rates without directional price risk
- **Capital Efficiency**: Concentrated exposure to funding payments
- **Novel DeFi Primitive**: First funding rate speculation platform on Starknet
- **Professional Trading UX**: Real-time rates, position management, and analytics

## How It Works

### Core Mechanism

1. **Deposit Collateral**: Users deposit USDC as collateral into the Funding Vault
2. **Open Position**: Choose Long YU (expecting positive funding) or Short YU (expecting negative funding)
3. **Earn/Pay Funding**: Positions accrue funding based on the implied rate vs actual rate
4. **Close Position**: Settle and withdraw collateral plus/minus funding payments

### Yield Units (YU)

- **Long YU**: Profits when actual funding rate > implied rate (bullish on funding)
- **Short YU**: Profits when actual funding rate < implied rate (bearish on funding)

### Funding Rate Oracle

The oracle aggregates funding rates from major perpetual exchanges and updates on-chain:
- Real-time funding rate feeds
- Historical rate tracking
- Market-specific rates (BTC-USD, ETH-USD)

## Architecture

```
┌─────────────────┐     ┌──────────────────┐     ┌─────────────────┐
│  Funding Oracle │────▶│   Funding Vault  │────▶│  Yield Units    │
│  (Rate Feeds)   │     │  (Core Logic)    │     │  (Long/Short)   │
└─────────────────┘     └──────────────────┘     └─────────────────┘
         │                       │                        │
         │                       │                        │
         ▼                       ▼                        ▼
   Rate Updates           Position Mgmt           ERC20 Tokens
   Market Config          Collateral              Transferable
   History                Settlement              Composable
```

## Contract Addresses (Starknet Mainnet)

| Contract | Address |
|----------|---------|
| Funding Oracle | `0x01a898b5e9cb32b48433d2ecb7ea4eacbae4e3ec96e22cee542238e417d549c9` |
| Funding Vault | `0x049c34deb0b122eb03d81c1d1ee9db3cdc9c1c9656aa280d1f3e7e0e3ddd00eb` |
| Long YU (BTC) | `0x05129385c47d79ac013c1cd3c5a78e5720a1f288ad7683020b1943ebed36cacf` |
| Short YU (BTC) | `0x07b3998578ed7b842f5b576f39fe83da03132040e154eb91b285fc19fc4e7848` |
| Collateral (USDC) | `0x033068F6539f8e6e6b131e6B2B814e6c34A5224bC66947c47DaB9dFeE93b35fb` |

## Technical Stack

### Smart Contracts
- **Language**: Cairo 2.14.0
- **Framework**: Scarb 2.10.1
- **Testing**: 68/68 tests passing
- **Deployment**: sncast 0.53.0

### Frontend
- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS
- **Wallet**: starknet-react, get-starknet
- **State**: Zustand

## Key Features

### For Traders
- Real-time funding rate display
- Position sizing with leverage
- P&L tracking and history
- One-click position management

### For LPs (Future)
- Provide liquidity to YU markets
- Earn trading fees
- Delta-neutral strategies

## Core Functions

### Deposit Collateral
```cairo
fn deposit(ref self: ContractState, amount: u256)
```

### Open Position
```cairo
fn open_position(
    ref self: ContractState,
    market_id: felt252,
    size: u256,
    is_long: bool,
    max_implied_rate: u256
) -> u256
```

### Close Position
```cairo
fn close_position(ref self: ContractState, position_id: u256)
```

### Settle Funding
```cairo
fn settle_funding(ref self: ContractState, position_id: u256)
```

## User Flow

1. **Connect Wallet** - ArgentX or Braavos
2. **Deposit USDC** - Add collateral to your vault balance
3. **Select Market** - Choose BTC-USD or ETH-USD
4. **Choose Direction** - Long (bullish funding) or Short (bearish funding)
5. **Set Size** - Enter position size
6. **Open Position** - Execute the trade
7. **Monitor** - Watch funding accrue in real-time
8. **Close** - Settle and withdraw

## Development

### Prerequisites
- Scarb 2.10.1
- sncast 0.53.0
- Node.js 18+

### Build Contracts
```bash
cd contracts
scarb build
```

### Run Tests
```bash
scarb test
```

### Deploy
```bash
sncast --account mainnet deploy --class-hash <class_hash>
```

### Run Frontend
```bash
cd frontend
npm install
npm run dev
```

## Test Transactions (Mainnet)

| Action | Transaction Hash |
|--------|-----------------|
| Add Market | `0x0186cb7f17bf1ee1c63c223e212f77864ed7b489a244b07f522740b209444c8c` |
| Update Rate | `0x05aa3d4843ee7d6976b9f327c00da4a8153902a4b7871d408fd65fdf39594691` |
| Approve USDC | `0x06d0ddefeec0e091a06f9f172bb8ecb9e955c10302c082a323885ac8e6f64793` |
| Deposit | `0x05e2c6030a509abc4346c7cf4e84a34cace8c19522c18debb1dc45ad2a7bad8b` |
| Open Position | `0x008516f5cd01f7b072e2dc8b4984dbbab945254d6733b05be5c1f4083c643ba2` |

## Security Considerations

- All contracts are immutable after deployment
- Oracle updates are permissioned to authorized updaters
- Collateral is held in the vault contract
- Position limits prevent excessive leverage

## License

MIT License

## Links

- [Starknet Explorer](https://starkscan.co/)
- [Documentation](./docs/)
- [Frontend](./frontend/)
