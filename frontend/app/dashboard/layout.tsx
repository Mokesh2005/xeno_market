"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { LayoutDashboard, LogOut, Settings } from 'lucide-react';

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const router = useRouter();
    const [tenantId, setTenantId] = useState<string | null>(null);

    useEffect(() => {
        const id = localStorage.getItem('tenantId');
        if (!id) {
            router.push('/');
        } else {
            setTenantId(id);
        }
    }, [router]);

    const handleLogout = () => {
        localStorage.removeItem('tenantId');
        router.push('/');
    };

    if (!tenantId) return null;

    return (
        <div className="flex h-screen bg-gray-100">
            {/* Sidebar */}
            <aside className="w-64 bg-white shadow-md">
                <div className="p-6 border-b">
                    <h1 className="text-2xl font-bold text-indigo-600">Xeno FDE</h1>
                </div>
                <nav className="p-4 space-y-2">
                    <Link href="/dashboard" className="flex items-center space-x-2 px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200">
                        <LayoutDashboard size={20} />
                        <span>Overview</span>
                    </Link>
                    <button className="flex items-center space-x-2 px-4 py-2 text-gray-500 hover:bg-gray-50 w-full text-left rounded-lg">
                        <Settings size={20} />
                        <span>Settings</span>
                    </button>
                    <button onClick={handleLogout} className="flex items-center space-x-2 px-4 py-2 text-red-500 hover:bg-red-50 w-full text-left rounded-lg mt-8">
                        <LogOut size={20} />
                        <span>Log Out</span>
                    </button>
                </nav>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-y-auto p-8">
                {children}
            </main>
        </div>
    );
}
