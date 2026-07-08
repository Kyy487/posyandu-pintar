'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/axios';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function LoginPage() {
    const router = useRouter();
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        try {
            // Memanggil endpoint login baru
            const response = await api.post('/api/auth/login', {
                phone_number: phone,
                password: password,
            });

            const { access_token, user } = response.data.data;

            // Simpan sesi dengan aman
            localStorage.setItem('token', access_token);
            localStorage.setItem('user', JSON.stringify(user));

            // Redirect bersih gaya Next.js (tanpa paksaan window.location)
            router.push('/dashboard');
        } catch (err: any) {
            setError(err.response?.data?.meta?.message || 'Nomor WhatsApp atau Password salah.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-zinc-900 p-4">
            <Card className="w-full max-w-md shadow-lg">
                <CardHeader className="space-y-2 text-center">
                    <CardTitle className="text-2xl font-bold tracking-tight">
                        Posyandu Pintar
                    </CardTitle>
                    <CardDescription>
                        Silakan masuk menggunakan Nomor WhatsApp dan Password Anda.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {error && (
                        <div className="mb-4 p-3 text-sm text-red-500 bg-red-100 rounded-md text-center font-medium">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleLogin} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="phone">Nomor WhatsApp</Label>
                            <Input
                                id="phone"
                                type="tel"
                                placeholder="Contoh: 081234567890"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                required
                                disabled={isLoading}
                            />
                        </div>
                        
                        <div className="space-y-2">
                            <Label htmlFor="password">Password / PIN</Label>
                            <Input
                                id="password"
                                type="password"
                                placeholder="Masukkan password Anda"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                disabled={isLoading}
                            />
                        </div>

                        <Button type="submit" className="w-full mt-6" disabled={isLoading || !phone || !password}>
                            {isLoading ? 'Memproses...' : 'Masuk ke Dashboard'}
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}