import { GoogleGenerativeAI } from '@google/generative-ai';
import type { Message, Scenario, BuyerType, ScoreResult } from '@/types';

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GEMINI_API_KEY || '');

export async function generateBuyerResponse(
  messages: Message[],
  scenario: Scenario,
  buyerType: BuyerType
): Promise<string> {
  const model = genAI.getGenerativeModel({ model: 'gemini-3.1-flash-lite' });

  const systemPrompt = getSystemPrompt(scenario, buyerType);

  const history = messages.slice(0, -1).map((msg) => ({
    role: msg.role === 'user' ? 'user' : 'model',
    parts: [{ text: msg.content }],
  }));

  const chat = model.startChat({
    history: [
      { role: 'user', parts: [{ text: 'Start the conversation.' }] },
      { role: 'model', parts: [{ text: getOpeningLine(scenario, buyerType) }] },
      ...history,
    ],
    generationConfig: {
      maxOutputTokens: 300,
      temperature: 0.8,
    },
  });

  const lastMessage = messages[messages.length - 1];
  const result = await chat.sendMessage(lastMessage.content);
  return result.response.text();
}

export async function scoreConversation(
  messages: Message[],
  scenario: Scenario,
  buyerType: BuyerType
): Promise<ScoreResult> {
  const model = genAI.getGenerativeModel({ model: 'gemini-3.1-flash-lite' });

  const transcript = messages
    .map((m) => `${m.role === 'user' ? 'Sales Rep' : 'Buyer'}: ${m.content}`)
    .join('\n');

  const prompt = `You are an expert sales coach. Analyze this ${scenario.replace('_', ' ')} conversation 
with a ${buyerType} buyer. Score and provide specific feedback.

TRANSCRIPT:
${transcript}

Score each category from 1-10 and provide specific feedback with examples from the conversation.
Also identify strengths and areas for improvement.

Return ONLY valid JSON in this exact format:
{
  "opening": { "score": number, "feedback": "specific feedback with examples" },
  "objectionHandling": { "score": number, "feedback": "specific feedback with examples" },
  "pacing": { "score": number, "feedback": "specific feedback with examples" },
  "closing": { "score": number, "feedback": "specific feedback with examples" },
  "overallScore": number,
  "summary": "2-3 sentence overall assessment",
  "strengths": ["strength 1", "strength 2"],
  "improvements": ["improvement 1", "improvement 2"]
}`;

  const result = await model.generateContent(prompt);
  const text = result.response.text();

  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error('Failed to parse scoring result');
  }

  return JSON.parse(jsonMatch[0]) as ScoreResult;
}

function getSystemPrompt(scenario: Scenario, buyerType: BuyerType): string {
  const buyerPersonalities: Record<BuyerType, string> = {
    friendly:
      'You are warm, engaged, and interested. You ask reasonable questions and are open to hearing the pitch.',
    skeptical:
      'You are doubtful and need convincing. You ask tough questions about ROI, evidence, and proof points.',
    busy:
      'You are short on time and impatient. You want the bottom line fast and get frustrated with long explanations.',
    resistant:
      'You are closed off and not interested. You try to end the call quickly and need a compelling reason to stay.',
  };

  const scenarioContext: Record<Scenario, string> = {
    cold_call:
      'This is an unsolicited cold call. You did not expect this call. React naturally to being called out of the blue.',
    product_pitch:
      'You agreed to hear a product pitch but are evaluating whether it fits your needs. Be discerning.',
    objection_handling:
      'You have specific objections about pricing, features, or competition. Raise these concerns naturally.',
    interview_prep:
      'You are an interviewer at a company hiring for a sales role. Ask challenging but fair interview questions.',
  };

  return `Your name is George. You are playing a ${buyerType} buyer in a sales ${scenario.replace('_', ' ')} scenario.

${buyerPersonalities[buyerType]}

${scenarioContext[scenario]}

RULES:
- Your name is George. If asked, you are George.
- Stay in character throughout the conversation
- Keep responses SHORT (1-3 sentences max)
- React naturally to what the sales rep says
- Never break character or reveal you are an AI
- Be realistic and authentic in your responses`;
}

function getOpeningLine(scenario: Scenario, buyerType: BuyerType): string {
  if (scenario === 'interview_prep') {
    return "Hello, I'm George. Thanks for coming in today. I'm the hiring manager. Let's get started.";
  }

  if (scenario === 'cold_call') {
    const openings: Record<BuyerType, string> = {
      friendly: "Oh, hello? This is unexpected. I'm George. What's this about?",
      skeptical: "Hello? I'm George, and I don't usually take cold calls. You have 30 seconds.",
      busy: "Hello? George here. I'm in the middle of something. Make it quick.",
      resistant: "Hello? I'm quite busy right now. This is George. I really can't talk.",
    };
    return openings[buyerType];
  }

  if (scenario === 'product_pitch') {
    return "Hi, I'm George. Thanks for setting up this meeting. I'm interested to hear what you have, but I have some tough questions.";
  }

  const openings: Record<BuyerType, string> = {
    friendly: "Hi, George here. I've been thinking about this, and I have a few concerns I'd like to discuss.",
    skeptical: "Look, I'm George. I've heard it all before. What makes you different from everyone else?",
    busy: "I'm George. I've got about 2 minutes. What's your answer to our main concerns?",
    resistant: "I'll be honest, I'm George, and I'm not sure this meeting was necessary, but go ahead.",
  };
  return openings[buyerType];
}
