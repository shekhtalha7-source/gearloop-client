'use client';
import { useEffect, useState } from 'react';

const API = (
  process.env.NEXT_PUBLIC_API_BASE_URL || 'https://gearloop-server-ten.vercel.app'
).replace(/\/$/, '');

type Month = { month: string; bookings: number; revenue: number };
type Data = {
  totalUsers: number;
  totalEquipment: number;
  totalBookings: number;
  pendingApprovals: number;
  completedRentals: number;
  totalRevenue: number;
  monthlyBookings: Month[];
};

export default function AdminOverview() {
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const tr = await fetch('/api/token', { credentials: 'include' });
        const t = await tr.json();
        const token = t.token || t.jwt || t.accessToken;
        const res = await fetch(API + '/analytics/admin', {
          headers: { Authorization: `Bearer ${token}` },
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.message || 'Request failed');
        setData(json);
      } catch (e) {
        setError((e as Error).message);
      }
    })();
  }, []);

  if (error) return <p className="p-6 text-red-600">{error}</p>;
  if (!data) return <p className="p-6">Loading...</p>;

  const cards: [string, string | number][] = [
    ['Total Users', data.totalUsers],
    ['Total Equipment', data.totalEquipment],
    ['Total Bookings', data.totalBookings],
    ['Pending Approvals', data.pendingApprovals],
    ['Completed Rentals', data.completedRentals],
    ['Total Revenue', `$${data.totalRevenue}`],
  ];
  const max = Math.max(1, ...data.monthlyBookings.map((m) => m.revenue));

  return (
    <div className="p-6">
      <h1 className="mb-6 text-3xl font-bold">Admin Overview</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(([label, value]) => (
          <div key={label} className="rounded-xl border p-5 shadow-sm">
            <p className="text-sm text-gray-500">{label}</p>
            <p className="mt-1 text-3xl font-bold">{value}</p>
          </div>
        ))}
      </div>
      <h2 className="mb-3 mt-10 text-xl font-semibold">Monthly Revenue</h2>
      <div className="flex h-56 items-end gap-3 rounded-xl border p-4">
        {data.monthlyBookings.length === 0 && <p className="text-gray-500">No data yet.</p>}
        {data.monthlyBookings.map((m) => (
          <div key={m.month} className="flex flex-1 flex-col items-center justify-end">
            <span className="mb-1 text-xs">${m.revenue}</span>
            <div className="w-full rounded-t bg-orange-500" style={{ height: `${(m.revenue / max) * 150}px` }} />
            <span className="mt-2 text-xs text-gray-600">{m.month}</span>
            <span className="text-[10px] text-gray-400">{m.bookings} bookings</span>
          </div>
        ))}
      </div>
    </div>
  );
}
