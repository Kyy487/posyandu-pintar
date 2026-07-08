// src/components/providers.tsx
'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';

export default function Providers({ children }: { children: React.ReactNode }) {
    // Memastikan QueryClient hanya dibuat sekali per sesi (menghindari memory leak)
    const [queryClient] = useState(
        () =>
            new QueryClient({
                defaultOptions: {
                    queries: {
                        staleTime: 60 * 1000, // Data dianggap fresh selama 1 menit
                        retry: 1, // Jika gagal fetch, coba ulang 1 kali saja
                        refetchOnWindowFocus: false, // Jangan fetch ulang setiap kali user pindah tab
                    },
                },
            })
    );

    return (
        <QueryClientProvider client={queryClient}>
            {children}
        </QueryClientProvider>
    );
}