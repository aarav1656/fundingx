// FundingX Contract Addresses (Starknet Mainnet)
// Deployed: January 9, 2026
import FundingVaultAbi from './abi/funding_vault.json';
import FundingOracleAbi from './abi/funding_oracle.json';
import YieldUnitAbi from './abi/yield_unit.json';

export const CONTRACTS = {
    // Starknet Mainnet addresses
    FUNDING_VAULT: '0x049c34deb0b122eb03d81c1d1ee9db3cdc9c1c9656aa280d1f3e7e0e3ddd00eb',
    FUNDING_ORACLE: '0x01a898b5e9cb32b48433d2ecb7ea4eacbae4e3ec96e22cee542238e417d549c9',
    LONG_YU_BTC: '0x05129385c47d79ac013c1cd3c5a78e5720a1f288ad7683020b1943ebed36cacf',
    SHORT_YU_BTC: '0x07b3998578ed7b842f5b576f39fe83da03132040e154eb91b285fc19fc4e7848',
    COLLATERAL_TOKEN: '0x033068F6539f8e6e6b131e6B2B814e6c34A5224bC66947c47DaB9dFeE93b35fb', // Native USDC
} as const;

// Export ABIs from compiled contracts
export const FUNDING_VAULT_ABI = FundingVaultAbi;
export const FUNDING_ORACLE_ABI = FundingOracleAbi;
export const YIELD_UNIT_ABI = YieldUnitAbi;

// Standard ERC20 ABI for token interactions
export const ERC20_ABI = [
    {
        type: 'function',
        name: 'name',
        inputs: [],
        outputs: [{ type: 'core::byte_array::ByteArray' }],
        state_mutability: 'view',
    },
    {
        type: 'function',
        name: 'symbol',
        inputs: [],
        outputs: [{ type: 'core::byte_array::ByteArray' }],
        state_mutability: 'view',
    },
    {
        type: 'function',
        name: 'decimals',
        inputs: [],
        outputs: [{ type: 'core::integer::u8' }],
        state_mutability: 'view',
    },
    {
        type: 'function',
        name: 'total_supply',
        inputs: [],
        outputs: [{ type: 'core::integer::u256' }],
        state_mutability: 'view',
    },
    {
        type: 'function',
        name: 'balance_of',
        inputs: [{ name: 'account', type: 'core::starknet::contract_address::ContractAddress' }],
        outputs: [{ type: 'core::integer::u256' }],
        state_mutability: 'view',
    },
    {
        type: 'function',
        name: 'allowance',
        inputs: [
            { name: 'owner', type: 'core::starknet::contract_address::ContractAddress' },
            { name: 'spender', type: 'core::starknet::contract_address::ContractAddress' },
        ],
        outputs: [{ type: 'core::integer::u256' }],
        state_mutability: 'view',
    },
    {
        type: 'function',
        name: 'transfer',
        inputs: [
            { name: 'recipient', type: 'core::starknet::contract_address::ContractAddress' },
            { name: 'amount', type: 'core::integer::u256' },
        ],
        outputs: [{ type: 'core::bool' }],
        state_mutability: 'external',
    },
    {
        type: 'function',
        name: 'transfer_from',
        inputs: [
            { name: 'sender', type: 'core::starknet::contract_address::ContractAddress' },
            { name: 'recipient', type: 'core::starknet::contract_address::ContractAddress' },
            { name: 'amount', type: 'core::integer::u256' },
        ],
        outputs: [{ type: 'core::bool' }],
        state_mutability: 'external',
    },
    {
        type: 'function',
        name: 'approve',
        inputs: [
            { name: 'spender', type: 'core::starknet::contract_address::ContractAddress' },
            { name: 'amount', type: 'core::integer::u256' },
        ],
        outputs: [{ type: 'core::bool' }],
        state_mutability: 'external',
    },
];

// Market IDs
export const MARKETS = {
    BTC_USD: 'BTC-USD',
    ETH_USD: 'ETH-USD',
} as const;

// Helper to convert string market ID to felt252
export function marketIdToFelt(marketId: string): string {
    // Convert string to hex felt252
    let hex = '0x';
    for (let i = 0; i < marketId.length; i++) {
        hex += marketId.charCodeAt(i).toString(16);
    }
    return hex;
}

// Scale factors
export const SCALE = BigInt('1000000000000000000'); // 1e18
export const USDC_DECIMALS = 6;
export const USDC_SCALE = BigInt('1000000'); // 1e6

// Helper functions
export function formatUSDC(amount: bigint): string {
    const value = Number(amount) / Number(USDC_SCALE);
    return value.toFixed(2);
}

export function parseUSDC(amount: string): bigint {
    const [intPart, fracPart = ''] = amount.split('.');
    const paddedFrac = fracPart.padEnd(USDC_DECIMALS, '0').slice(0, USDC_DECIMALS);
    return BigInt(intPart + paddedFrac);
}

export function formatRate(rate: bigint): string {
    // Rates are in 1e18 format, convert to percentage
    const percentage = Number(rate) / Number(SCALE) * 100;
    return percentage.toFixed(4) + '%';
}
