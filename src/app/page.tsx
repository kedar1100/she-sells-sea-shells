import Link from 'next/link';

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      <nav className="flex items-center justify-between px-6 py-4 max-w-7xl mx-auto">
        <span className="text-xl font-bold text-ocean-700">She Sells Sea Shells</span>
        <div className="flex items-center gap-4">
          <Link href="/login" className="text-gray-600 hover:text-ocean-600 font-medium">
            Sign In
          </Link>
          <Link
            href="/register"
            className="bg-ocean-600 text-white px-5 py-2 rounded-lg font-medium hover:bg-ocean-700 transition"
          >
            Get Started
          </Link>
        </div>
      </nav>

      <section className="max-w-7xl mx-auto px-6 pt-20 pb-32 text-center">
        <h1 className="text-5xl md:text-7xl font-bold text-gray-900 leading-tight">
          Master Your <span className="text-ocean-600">Sales Pitch</span>
        </h1>
        <p className="text-xl text-gray-600 mt-6 max-w-2xl mx-auto">
          Practice cold calls, product pitches, and objection handling with AI-powered buyers.
          Get real-time feedback on your opening, pacing, and close.
        </p>
        <div className="flex items-center justify-center gap-4 mt-10">
          <Link
            href="/register"
            className="bg-ocean-600 text-white px-8 py-4 rounded-xl text-lg font-semibold hover:bg-ocean-700 transition shadow-lg shadow-ocean-600/25"
          >
            Start Practicing Free
          </Link>
          <Link
            href="/login"
            className="bg-white text-gray-700 px-8 py-4 rounded-xl text-lg font-semibold hover:bg-gray-100 transition border border-gray-200"
          >
            Sign In
          </Link>
        </div>
      </section>

      <section className="bg-white py-24">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-16">
            Why She Sells Sea Shells?
          </h2>
          <div className="grid md:grid-cols-3 gap-12">
            <FeatureCard
              icon="🎭"
              title="AI Roleplay"
              description="Practice with realistic AI buyers that react naturally to your pitch. Choose from 4 distinct personality types."
            />
            <FeatureCard
              icon="📊"
              title="Instant Scoring"
              description="Get AI-powered scores on your opening, objection handling, pacing, and closing with specific feedback."
            />
            <FeatureCard
              icon="🎯"
              title="4 Practice Modes"
              description="Cold calls, product pitches, objection handling, and interview prep - all in one platform."
            />
          </div>
        </div>
      </section>

      <section className="py-24">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-16">
            Meet Your AI Buyers
          </h2>
          <div className="grid md:grid-cols-4 gap-8">
            <BuyerCard emoji="😊" title="Friendly" description="Warm and engaged" color="seafoam" />
            <BuyerCard emoji="🧐" title="Skeptical" description="Needs convincing" color="ocean" />
            <BuyerCard emoji="⏰" title="Busy" description="Short on time" color="sand" />
            <BuyerCard emoji="🚫" title="Resistant" description="Hard to reach" color="coral" />
          </div>
        </div>
      </section>

      <section className="bg-ocean-600 py-20">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold text-white mb-6">
            Ready to Level Up Your Sales Game?
          </h2>
          <p className="text-ocean-100 text-lg mb-8">
            Join now and start practicing with AI buyers. No credit card required.
          </p>
          <Link
            href="/register"
            className="bg-white text-ocean-600 px-8 py-4 rounded-xl text-lg font-semibold hover:bg-ocean-50 transition inline-block"
          >
            Get Started for Free
          </Link>
        </div>
      </section>

      <footer className="py-8 text-center text-gray-500 text-sm">
        <p>She Sells Sea Shells &copy; 2026 &mdash; AI Sales Practice Platform</p>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: string; title: string; description: string }) {
  return (
    <div className="text-center">
      <div className="text-5xl mb-4">{icon}</div>
      <h3 className="text-xl font-bold text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-600">{description}</p>
    </div>
  );
}

function BuyerCard({
  emoji,
  title,
  description,
  color,
}: {
  emoji: string;
  title: string;
  description: string;
  color: string;
}) {
  const colorMap: Record<string, string> = {
    seafoam: 'bg-seafoam-50 border-seafoam-200',
    ocean: 'bg-ocean-50 border-ocean-200',
    sand: 'bg-sand-50 border-sand-200',
    coral: 'bg-coral-50 border-coral-200',
  };

  return (
    <div className={`rounded-2xl p-6 text-center border ${colorMap[color]}`}>
      <div className="text-4xl mb-3">{emoji}</div>
      <h3 className="font-bold text-gray-900">{title}</h3>
      <p className="text-sm text-gray-600 mt-1">{description}</p>
    </div>
  );
}
