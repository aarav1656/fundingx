'use client';

import { useAccount, useContract, useSendTransaction } from '@starknet-react/core';
import { CONTRACTS, FUNDING_VAULT_ABI } from '@/lib/contracts';
import { useMemo } from 'react';
import { CallData, cairo } from 'starknet';

export function useFundingContract() {
    const { address } = useAccount();

    const { contract } = useContract({
        abi: FUNDING_VAULT_ABI as any,
        address: CONTRACTS.FUNDING_VAULT as `0x${string}`,
    });

    const { sendAsync: sendTransaction, data: txData, isPending } = useSendTransaction({});

    const deposit = async (amount: bigint) => {
        if (!address || !contract) return;

        return await sendTransaction([
            {
                contractAddress: CONTRACTS.FUNDING_VAULT,
                entrypoint: 'deposit',
                calldata: CallData.compile([cairo.uint256(amount)]),
            }
        ]);
    };

    const openPosition = async (marketId: string, size: bigint, isLong: boolean, maxImpliedRate?: bigint) => {
        if (!address || !contract) return;

        // Default max implied rate: 100% (1e18 for 18 decimals)
        const defaultMaxRate = BigInt('1000000000000000000');

        return await sendTransaction([
            {
                contractAddress: CONTRACTS.FUNDING_VAULT,
                entrypoint: 'open_position',
                calldata: CallData.compile([
                    marketId,
                    cairo.uint256(size),
                    isLong,
                    cairo.uint256(maxImpliedRate ?? defaultMaxRate),
                ]),
            }
        ]);
    };

    const closePosition = async (positionId: bigint) => {
        if (!address || !contract) return;

        return await sendTransaction([
            {
                contractAddress: CONTRACTS.FUNDING_VAULT,
                entrypoint: 'close_position',
                calldata: CallData.compile([cairo.uint256(positionId)]),
            }
        ]);
    };

    return {
        contract,
        deposit,
        openPosition,
        closePosition,
        isPending,
        txHash: txData?.transaction_hash,
    };
}
