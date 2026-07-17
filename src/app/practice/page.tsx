'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { SCENARIOS, BUYER_TYPES } from '@/types';
import type { Scenario, BuyerType } from '@/types';
import { ArrowLeft, LogOut } from 'lucide-react';
import Link from 'next/link';

export default function PracticePage() {
  const router = useRouter();
  const [scenario, setScenario] = useState<Scenario | null>(null);
  const [buyerType, setBuyerType] = useState<BuyerType | null>(null);
  const [loading, setLoading] = useState(false);

  const handleStart = async () => {
    if (!scenario || !buyerType) return;
    setLoading(true);

    try {
      const res = await fetch('/api/practice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scenario, buyerType }),
      });

      if (!res.ok) throw new Error('Failed to create session');
      const data = await res.json();
      router.push(`/practice/${data.sessionId}`);
    } catch {
      setLoading(false);
      alert('Failed to start practice session. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="flex items-center justify-between px-6 py-4 bg-white border-b">
        <Link href="/" className="flex items-center gap-2 text-ocean-700 font-bold">
          <ArrowLeft className="w-4 h-4" /> She Sells Sea Shells
        </Link>
        <form action="/api/auth/logout" method="POST">
          <button type="submit" className="flex items-center gap-1 text-gray-500 hover:text-gray-700 text-sm">
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </form>
      </nav>

      <div className="max-w-4xl mx-auto px-6 py-12">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Choose Your Practice</h1>
        <p className="text-gray-600 mb-10">Select a scenario and buyer personality to practice with.</p>

        <h2 className="text-lg font-semibold text-gray-800 mb-4">Scenario</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10">
          {(Object.entries(SCENARIOS) as [Scenario, typeof SCENARIOS[Scenario]][]).map(([key, val]) => (
            <button
              key={key}
              onClick={() => setScenario(key)}
              className={`p-5 rounded-xl border-2 text-left transition ${
                scenario === key
                  ? 'border-ocean-500 bg-ocean-50 shadow-md'
                  : 'border-gray-200 bg-white hover:border-gray-300'
              }`}
            >
              <span className="text-2xl">{val.icon}</span>
              <h3 className="font-bold text-gray-900 mt-2">{val.title}</h3>
              <p className="text-sm text-gray-600 mt-1">{val.description}</p>
            </button>
          ))}
        </div>

        <h2 className="text-lg font-semibold text-gray-800 mb-4">Buyer Personality</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10">
          {(Object.entries(BUYER_TYPES) as [BuyerType, typeof BUYER_TYPES[BuyerType]][]).map(([key, val]) => (
            <button
              key={key}
              onClick={() => setBuyerType(key)}
              className={`p-5 rounded-xl border-2 text-left transition ${
                buyerType === key
                  ? 'border-ocean-500 bg-ocean-50 shadow-md'
                  : 'border-gray-200 bg-white hover:border-gray-300'
              }`}
            >
              <h3 className="font-bold text-gray-900">{val.title}</h3>
              <p className="text-sm text-gray-600 mt-1">{val.description}</p>
              <p className="text-xs text-gray-400 mt-2 italic">{val.personality}</p>
            </button>
          ))}
        </div>

        <button
          onClick={handleStart}
          disabled={!scenario || !buyerType || loading}
          className="w-full bg-ocean-600 text-white py-4 rounded-xl text-lg font-semibold hover:bg-ocean-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Starting...' : 'Start Practice Session'}
        </button>
      </div>
    </div>
  );
}
