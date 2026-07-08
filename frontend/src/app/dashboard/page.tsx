'use client';

import { useEffect, useState } from 'react';

export default function DashboardPage() {
    const [user, setUser] = useState<any>(null);

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        const token = localStorage.getItem('token');

        // Jika tidak ada token, tendang kembali ke login
        if (!token) {
            window.location.href = '/login';
        } else if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
    };

    if (!user) return <div className="flex h-screen items-center justify-center">Memuat...</div>;

    return (
        <div className="min-h-screen p-8 bg-zinc-50 text-zinc-900">
            <div className="max-w-md mx-auto bg-white p-6 rounded-xl shadow-md border">
                <h1 className="text-2xl font-bold mb-4">Dashboard Posyandu Pintar</h1>
                <div className="space-y-2 mb-6">
                    <p className="p-3 bg-zinc-100 rounded-lg"><strong>Nama:</strong> {user.name}</p>
                    <p className="p-3 bg-zinc-100 rounded-lg"><strong>No. WA:</strong> {user.phone_number}</p>
                    <p className="p-3 bg-zinc-100 rounded-lg"><strong>Role:</strong> {user.roles?.join(', ')}</p>
                </div>
                <button 
                    onClick={handleLogout}
                    className="w-full bg-red-600 text-white py-2 rounded-lg hover:bg-red-700 transition"
                >
                    Keluar Aplikasi
                </button>
            </div>
        </div>
    );
}