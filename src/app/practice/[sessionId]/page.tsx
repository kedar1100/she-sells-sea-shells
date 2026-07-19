'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Send, Mic, MicOff, Flag, Volume2, VolumeX, Info } from 'lucide-react';
import type { Message, Scenario, BuyerType } from '@/types';
import { SCENARIOS, BUYER_TYPES } from '@/types';

const BUYER_TIPS: Record<BuyerType, string[]> = {
  friendly: [
    'George is open to conversation — build rapport first',
    'Ask about his needs and listen actively',
    'He responds well to enthusiasm and genuine interest',
  ],
  skeptical: [
    'George needs proof — have data and examples ready',
    'Address his concerns directly, don\'t dodge questions',
    'Build credibility before making claims',
  ],
  busy: [
    'Get to the point fast — George values his time',
    'Lead with the key benefit, save details for later',
    'Be concise and respect his schedule',
  ],
  resistant: [
    'George doesn\'t want to be sold to — be conversational',
    'Find a genuine pain point before pitching',
    'Don\'t push too hard — create curiosity instead',
  ],
};

const SCENARIO_TIPS: Record<Scenario, string[]> = {
  cold_call: [
    'You called George — he didn\'t expect this',
    'Build rapport quickly in the first 10 seconds',
    'Have a clear reason for calling',
  ],
  product_pitch: [
    'George agreed to hear your pitch — make it count',
    'Focus on his problems, not just features',
    'Ask discovery questions before diving in',
  ],
  objection_handling: [
    'George has concerns — listen before responding',
    'Acknowledge his objection, then reframe it',
    'Use social proof or data to counter',
  ],
  interview_prep: [
    'George is the interviewer — be professional',
    'Use the STAR method for behavioral questions',
    'Show enthusiasm for sales and the role',
  ],
};

export default function SessionPage({ params }: { params: Promise<{ sessionId: string }> }) {
  const router = useRouter();
  const [sessionId, setSessionId] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [scenario, setScenario] = useState<Scenario | null>(null);
  const [buyerType, setBuyerType] = useState<BuyerType | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const [initialized, setInitialized] = useState(false);
  const [hasSpeechRecognition, setHasSpeechRecognition] = useState(false);

  useEffect(() => {
    setHasSpeechRecognition(
      typeof window !== 'undefined' &&
        ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)
    );
  }, []);

  useEffect(() => {
    params.then((p) => setSessionId(p.sessionId));
  }, [params]);

  useEffect(() => {
    if (!sessionId) return;
    fetch(`/api/practice/${sessionId}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.scenario) setScenario(data.scenario as Scenario);
        if (data.buyerType) setBuyerType(data.buyerType as BuyerType);
      })
      .catch(() => {});
  }, [sessionId]);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  useEffect(() => {
    if (initialized || !sessionId) return;
    setInitialized(true);

    setMessages([
      {
        role: 'assistant',
        content: 'George is ready to talk. When you are ready, introduce yourself and begin your pitch.',
        timestamp: Date.now(),
      },
    ]);
  }, [sessionId, initialized]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return;

    const userMessage: Message = {
      role: 'user',
      content: text.trim(),
      timestamp: Date.now(),
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, messages: updatedMessages }),
      });

      if (!res.ok) throw new Error('Failed to get response');

      const data = await res.json();
      const buyerMessage: Message = {
        role: 'assistant',
        content: data.response,
        timestamp: Date.now(),
      };

      setMessages((prev) => [...prev, buyerMessage]);

      if (voiceEnabled) {
        speak(data.response);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: 'Sorry, there was an error. Please try again.',
          timestamp: Date.now(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      window.speechSynthesis.speak(utterance);
    }
  };

  const toggleVoice = () => {
    setVoiceEnabled(!voiceEnabled);
    if (voiceEnabled) {
      window.speechSynthesis?.cancel();
    }
  };

  const startRecording = () => {
    const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognitionAPI();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      const transcript = event.results[0][0].transcript;
      setInput(transcript);
      setIsRecording(false);
      recognition.stop();
    };

    recognition.onerror = () => {
      setIsRecording(false);
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
    setIsRecording(true);
  };

  const stopRecording = () => {
    recognitionRef.current?.stop();
    setIsRecording(false);
  };

  const endSession = () => {
    if (messages.length < 3) {
      alert('Please have a longer conversation before ending the session.');
      return;
    }
    router.push(`/results/${sessionId}`);
  };

  const scenarioInfo = scenario ? SCENARIOS[scenario] : null;
  const buyerInfo = buyerType ? BUYER_TYPES[buyerType] : null;

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      <nav className="flex items-center justify-between px-4 py-3 bg-white border-b shrink-0">
        <button onClick={() => router.push('/practice')} className="flex items-center gap-1 text-gray-600 hover:text-gray-900">
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
        <span className="font-semibold text-gray-900">Practice Session — George</span>
        <div className="flex items-center gap-3">
          <button
            onClick={toggleVoice}
            disabled={!hasSpeechRecognition}
            className={`p-2 rounded-lg transition ${!hasSpeechRecognition ? 'text-gray-300 cursor-not-allowed' : voiceEnabled ? 'bg-ocean-100 text-ocean-700' : 'text-gray-400 hover:text-gray-600'}`}
            title={!hasSpeechRecognition ? 'Voice not supported in this browser' : voiceEnabled ? 'Disable voice' : 'Enable voice'}
          >
            {voiceEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
          <button
            onClick={endSession}
            className="flex items-center gap-1 bg-coral-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-coral-600 transition"
          >
            <Flag className="w-4 h-4" /> End & Score
          </button>
        </div>
      </nav>

      <div className="flex-1 flex min-h-0">
        {/* Left Panel — Briefing */}
        <div className="w-[38%] border-r bg-white flex flex-col min-h-0">
          <div className="px-4 py-3 border-b bg-gray-50 shrink-0">
            <div className="flex items-center gap-2">
              <Info className="w-4 h-4 text-ocean-500" />
              <span className="text-sm font-semibold text-gray-800">Briefing</span>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
            {scenarioInfo && buyerInfo ? (
              <>
                <div>
                  <p className="text-[10px] uppercase tracking-wider font-bold text-gray-400 mb-2">Scenario</p>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-ocean-50 text-ocean-700 rounded-full text-xs font-medium border border-ocean-200">
                    {scenarioInfo.icon} {scenarioInfo.title}
                  </span>
                  <p className="text-xs text-gray-500 mt-2">{scenarioInfo.description}</p>
                </div>

                <div>
                  <p className="text-[10px] uppercase tracking-wider font-bold text-gray-400 mb-2">Your Buyer — George</p>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-seafoam-50 text-seafoam-700 rounded-full text-xs font-medium border border-seafoam-200">
                    👤 {buyerInfo.title}
                  </span>
                  <p className="text-xs text-gray-500 mt-2">{buyerInfo.personality}</p>
                </div>

                <div>
                  <p className="text-[10px] uppercase tracking-wider font-bold text-gray-400 mb-2">Scenario Tips</p>
                  <ul className="space-y-2">
                    {SCENARIO_TIPS[scenario!].map((tip, i) => (
                      <li key={i} className="text-xs text-gray-600 flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-ocean-400 mt-1.5 shrink-0" />
                        {tip}
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <p className="text-[10px] uppercase tracking-wider font-bold text-gray-400 mb-2">How to Handle George</p>
                  <ul className="space-y-2">
                    {BUYER_TIPS[buyerType!].map((tip, i) => (
                      <li key={i} className="text-xs text-gray-600 flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-seafoam-400 mt-1.5 shrink-0" />
                        {tip}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-amber-50 border border-amber-200 rounded-xl p-3">
                  <p className="text-[10px] uppercase tracking-wider font-bold text-amber-600 mb-1">Reminder</p>
                  <p className="text-xs text-amber-700">
                    George will judge you on: <strong>Opening</strong>, <strong>Objection Handling</strong>, <strong>Pacing</strong>, and <strong>Closing</strong>.
                  </p>
                </div>
              </>
            ) : (
              <div className="flex items-center justify-center h-full text-gray-400 text-sm">Loading briefing...</div>
            )}
          </div>
        </div>

        {/* Right Panel — Chat */}
        <div className="flex-1 flex flex-col min-h-0 min-w-0">
          <div className="flex-1 overflow-y-auto px-4 py-6 space-y-4 max-w-3xl mx-auto w-full">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[85%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-ocean-600 text-white rounded-br-md'
                      : 'bg-white text-gray-800 border border-gray-200 rounded-bl-md shadow-sm'
                  }`}
                >
                  {msg.role === 'assistant' && (
                    <span className="text-[10px] font-semibold text-gray-400 block mb-1">George</span>
                  )}
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-white border border-gray-200 rounded-2xl rounded-bl-md px-4 py-3 shadow-sm">
                  <span className="text-[10px] font-semibold text-gray-400 block mb-1">George</span>
                  <div className="flex gap-1">
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="px-4 py-4 bg-white border-t shrink-0">
            <div className="max-w-3xl mx-auto flex items-end gap-3">
              <button
                onClick={hasSpeechRecognition ? (isRecording ? stopRecording : startRecording) : undefined}
                disabled={!hasSpeechRecognition}
                className={`p-3 rounded-xl transition ${
                  !hasSpeechRecognition
                    ? 'bg-gray-100 text-gray-300 cursor-not-allowed'
                    : isRecording
                      ? 'bg-coral-500 text-white animate-pulse'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
                title={!hasSpeechRecognition ? 'Voice input not supported in this browser' : isRecording ? 'Stop recording' : 'Start voice input'}
              >
                {isRecording ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              </button>
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage(input);
                  }
                }}
                placeholder="Type your pitch or response..."
                rows={1}
                className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-ocean-500 focus:border-transparent outline-none transition resize-none overflow-y-auto max-h-32"
                disabled={loading}
              />
              <button
                onClick={() => sendMessage(input)}
                disabled={!input.trim() || loading}
                className="p-3 bg-ocean-600 text-white rounded-xl hover:bg-ocean-700 transition disabled:opacity-50"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
