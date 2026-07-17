'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Star, TrendingUp, AlertTriangle, CheckCircle } from 'lucide-react';
import Link from 'next/link';
import type { ScoreResult } from '@/types';

export default function ResultsPage({ params }: { params: Promise<{ sessionId: string }> }) {
  const router = useRouter();
  const [scores, setScores] = useState<ScoreResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sessionId, setSessionId] = useState('');

  useEffect(() => {
    params.then((p) => setSessionId(p.sessionId));
  }, [params]);

  useEffect(() => {
    if (!sessionId) return;

    const fetchScores = async () => {
      try {
        const res = await fetch('/api/score', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sessionId }),
        });

        if (!res.ok) throw new Error('Failed to score');
        const data = await res.json();
        setScores(data.scores);
      } catch {
        setError('Failed to generate scores. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchScores();
  }, [sessionId]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-ocean-200 border-t-ocean-600 rounded-full animate-spin mx-auto" />
          <p className="mt-4 text-gray-600 text-lg">Analyzing your performance...</p>
          <p className="text-gray-400 text-sm mt-1">Our AI judge is reviewing your conversation</p>
        </div>
      </div>
    );
  }

  if (error || !scores) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <AlertTriangle className="w-12 h-12 text-coral-500 mx-auto" />
          <p className="mt-4 text-gray-700">{error || 'No scores available'}</p>
          <button
            onClick={() => router.push('/practice')}
            className="mt-4 bg-ocean-600 text-white px-6 py-2 rounded-lg hover:bg-ocean-700 transition"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="flex items-center justify-between px-6 py-4 bg-white border-b">
        <Link href="/practice" className="flex items-center gap-1 text-gray-600 hover:text-gray-900">
          <ArrowLeft className="w-4 h-4" /> Practice
        </Link>
        <span className="font-semibold text-gray-900">Session Results</span>
        <Link href="/dashboard" className="text-ocean-600 font-medium text-sm hover:underline">
          Dashboard
        </Link>
      </nav>

      <div className="max-w-3xl mx-auto px-6 py-10">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-ocean-100 text-ocean-700 text-3xl font-bold mb-4">
            {scores.overallScore}
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Overall Score: {scores.overallScore}/100</h1>
          <p className="text-gray-600 mt-2 max-w-xl mx-auto">{scores.summary}</p>
        </div>

        <div className="grid gap-6 mb-10">
          <ScoreCard title="Opening" score={scores.opening.score} feedback={scores.opening.feedback} icon="🎯" />
          <ScoreCard title="Objection Handling" score={scores.objectionHandling.score} feedback={scores.objectionHandling.feedback} icon="🛡️" />
          <ScoreCard title="Pacing" score={scores.pacing.score} feedback={scores.pacing.feedback} icon="⏱️" />
          <ScoreCard title="Closing" score={scores.closing.score} feedback={scores.closing.feedback} icon="🏁" />
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-10">
          <div className="bg-seafoam-50 border border-seafoam-200 rounded-2xl p-6">
            <h3 className="flex items-center gap-2 font-bold text-seafoam-800 mb-3">
              <CheckCircle className="w-5 h-5" /> Strengths
            </h3>
            <ul className="space-y-2">
              {scores.strengths.map((s, i) => (
                <li key={i} className="text-sm text-seafoam-700 flex items-start gap-2">
                  <span className="text-seafoam-500 mt-0.5">+</span> {s}
                </li>
              ))}
            </ul>
          </div>
          <div className="bg-sand-50 border border-sand-200 rounded-2xl p-6">
            <h3 className="flex items-center gap-2 font-bold text-sand-800 mb-3">
              <TrendingUp className="w-5 h-5" /> Areas to Improve
            </h3>
            <ul className="space-y-2">
              {scores.improvements.map((s, i) => (
                <li key={i} className="text-sm text-sand-700 flex items-start gap-2">
                  <span className="text-sand-500 mt-0.5">!</span> {s}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex gap-4">
          <Link
            href="/practice"
            className="flex-1 text-center bg-ocean-600 text-white py-3 rounded-xl font-semibold hover:bg-ocean-700 transition"
          >
            Practice Again
          </Link>
          <Link
            href="/dashboard"
            className="flex-1 text-center bg-white text-gray-700 py-3 rounded-xl font-semibold border border-gray-200 hover:bg-gray-50 transition"
          >
            View Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}

function ScoreCard({
  title,
  score,
  feedback,
  icon,
}: {
  title: string;
  score: number;
  feedback: string;
  icon: string;
}) {
  const getScoreColor = (s: number) => {
    if (s >= 8) return 'text-seafoam-600';
    if (s >= 6) return 'text-sand-600';
    return 'text-coral-600';
  };

  const getBarColor = (s: number) => {
    if (s >= 8) return 'bg-seafoam-500';
    if (s >= 6) return 'bg-sand-500';
    return 'bg-coral-500';
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <h3 className="flex items-center gap-2 font-bold text-gray-900">
          <span>{icon}</span> {title}
        </h3>
        <span className={`text-2xl font-bold ${getScoreColor(score)}`}>
          <Star className="w-4 h-4 inline mr-1" />
          {score}/10
        </span>
      </div>
      <div className="w-full bg-gray-100 rounded-full h-2 mb-3">
        <div className={`${getBarColor(score)} h-2 rounded-full transition-all`} style={{ width: `${score * 10}%` }} />
      </div>
      <p className="text-sm text-gray-600 leading-relaxed">{feedback}</p>
    </div>
  );
}
