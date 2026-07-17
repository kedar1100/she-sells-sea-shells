export type Scenario = 'cold_call' | 'product_pitch' | 'objection_handling' | 'interview_prep';

export type BuyerType = 'friendly' | 'skeptical' | 'busy' | 'resistant';

export interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export interface ScoreResult {
  opening: {
    score: number;
    feedback: string;
  };
  objectionHandling: {
    score: number;
    feedback: string;
  };
  pacing: {
    score: number;
    feedback: string;
  };
  closing: {
    score: number;
    feedback: string;
  };
  overallScore: number;
  summary: string;
  strengths: string[];
  improvements: string[];
}

export const SCENARIOS: Record<Scenario, { title: string; description: string; icon: string }> = {
  cold_call: {
    title: 'Cold Call',
    description: 'Practice calling prospects out of the blue and building rapport quickly',
    icon: '📞',
  },
  product_pitch: {
    title: 'Product Pitch',
    description: 'Present your product or service to an interested buyer',
    icon: '🎯',
  },
  objection_handling: {
    title: 'Objection Handling',
    description: 'Handle pricing, feature, and competitor objections',
    icon: '🛡️',
  },
  interview_prep: {
    title: 'Interview Prep',
    description: 'Practice answering sales-related interview questions',
    icon: '💼',
  },
};

export const BUYER_TYPES: Record<BuyerType, { title: string; description: string; personality: string }> = {
  friendly: {
    title: 'Friendly & Engaged',
    description: 'Easy to talk to, asks reasonable questions',
    personality: 'Warm, responsive, interested in learning more',
  },
  skeptical: {
    title: 'Skeptical & Challenging',
    description: 'Asks tough questions, needs convincing',
    personality: 'Doubtful, probing, wants proof and evidence',
  },
  busy: {
    title: 'Busy & Impatient',
    description: 'Rushed, impatience, wants quick answers',
    personality: 'Short on time, direct, wants the bottom line fast',
  },
  resistant: {
    title: 'Resistant & Dismissive',
    description: 'Not interested, tries to end call quickly',
    personality: 'Closed off, wants to hang up, needs a compelling reason to stay',
  },
};
