'use client';

import { mainnet } from '@starknet-react/chains';
import {
  StarknetConfig,
  publicProvider,
  argent,
  braavos,
} from '@starknet-react/core';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactNode, useState } from 'react';

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());

  // Explicitly define only Starknet wallets
  const connectors = [
    argent(),
    braavos(),
  ];

  // Mainnet only - contracts deployed on mainnet
  const chains = [mainnet];

  return (
    <QueryClientProvider client={queryClient}>
      <StarknetConfig
        chains={chains}
        provider={publicProvider()}
        connectors={connectors}
      >
        {children}
      </StarknetConfig>
    </QueryClientProvider>
  );
}
