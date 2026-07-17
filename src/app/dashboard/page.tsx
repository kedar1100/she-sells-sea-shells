'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, BarChart3, Calendar, LogOut, Trophy } from 'lucide-react';
import { SCENARIOS, BUYER_TYPES } from '@/types';
import type { Scenario, BuyerType } from '@/types';

interface SessionData {
  id: string;
  scenario: string;
  buyerType: string;
  createdAt: string;
  scores: {
    overallScore: number;
  } | null;
}

export default function DashboardPage() {
  const [sessions, setSessions] = useState<SessionData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/practice/history')
      .then((res) => res.json())
      .then((data) => {
        setSessions(data.sessions || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const completedSessions = sessions.filter((s) => s.scores);
  const avgScore =
    completedSessions.length > 0
      ? Math.round(
          completedSessions.reduce((sum, s) => sum + (s.scores?.overallScore || 0), 0) /
            completedSessions.length
        )
      : 0;

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="flex items-center justify-between px-6 py-4 bg-white border-b">
        <Link href="/practice" className="flex items-center gap-1 text-gray-600 hover:text-gray-900">
          <ArrowLeft className="w-4 h-4" /> Practice
        </Link>
        <span className="font-semibold text-gray-900">Dashboard</span>
        <form action="/api/auth/logout" method="POST">
          <button type="submit" className="flex items-center gap-1 text-gray-500 hover:text-gray-700 text-sm">
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </form>
      </nav>

      <div className="max-w-5xl mx-auto px-6 py-10">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Your Progress</h1>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-10">
          <StatCard
            icon={<BarChart3 className="w-6 h-6 text-ocean-600" />}
            label="Total Sessions"
            value={sessions.length.toString()}
          />
          <StatCard
            icon={<Trophy className="w-6 h-6 text-sand-600" />}
            label="Average Score"
            value={avgScore > 0 ? `${avgScore}/100` : '-'}
          />
          <StatCard
            icon={<Calendar className="w-6 h-6 text-seafoam-600" />}
            label="Completed"
            value={completedSessions.length.toString()}
          />
        </div>

        <h2 className="text-xl font-bold text-gray-900 mb-4">Recent Sessions</h2>

        {loading ? (
          <div className="text-center py-12 text-gray-400">Loading...</div>
        ) : sessions.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-gray-200">
            <p className="text-gray-500 text-lg">No sessions yet</p>
            <Link
              href="/practice"
              className="inline-block mt-4 bg-ocean-600 text-white px-6 py-2 rounded-lg hover:bg-ocean-700 transition"
            >
              Start Your First Session
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {sessions.map((session) => (
              <Link
                key={session.id}
                href={`/results/${session.id}`}
                className="flex items-center justify-between bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition"
              >
                <div>
                  <span className="text-lg">
                    {SCENARIOS[session.scenario as Scenario]?.icon || '📝'}
                  </span>
                  <span className="ml-2 font-semibold text-gray-900">
                    {SCENARIOS[session.scenario as Scenario]?.title || session.scenario}
                  </span>
                  <span className="ml-3 text-sm text-gray-400">
                    with {BUYER_TYPES[session.buyerType as BuyerType]?.title || session.buyerType}
                  </span>
                </div>
                <div className="flex items-center gap-4">
                  {session.scores && (
                    <span className="text-lg font-bold text-ocean-600">
                      {session.scores.overallScore}/100
                    </span>
                  )}
                  <span className="text-sm text-gray-400">
                    {new Date(session.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <div className="flex items-center gap-3 mb-2">
        {icon}
        <span className="text-sm text-gray-500">{label}</span>
      </div>
      <p className="text-3xl font-bold text-gray-900">{value}</p>
    </div>
  );
}
