import { useState } from 'react';
import { Sparkles, Brain, Target, TrendingUp } from 'lucide-react';
import { Button } from '../components/Button';
import { Modal } from '../components/Modal';
import { useAuth } from '../contexts/AuthContext';
import Particles from "react-tsparticles";

interface LandingProps {
  onGetStarted: () => void;
  onShowAuth: () => void;
}

export function Landing({ onGetStarted, onShowAuth }: LandingProps) {
  const [showAbout, setShowAbout] = useState(false);
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900/40 to-purple-900 text-white overflow-hidden relative">
      {/* Particles background */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-blue-500/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-12 right-20 w-96 h-96 bg-cyan-500/20 rounded-full blur-3xl animate-pulse delay-1000" />
        <div className="absolute top-1/2 left-3/4 w-64 h-64 bg-violet-400/10 rounded-full blur-3xl animate-pulse delay-500" />
        <Particles
          options={{
            background: { color: "transparent" },
            fullScreen: { enable: false },
            particles: {
              number: { value: 34 },
              color: { value: ["#22d3ee", "#2563eb", "#e879f9"] },
              shape: { type: ["circle", "star"] },
              opacity: { value: 0.22 },
              size: { value: { min: 3, max: 7 } },
              move: { enable: true, speed: 2, direction: "none", outModes: "bounce" }
            }
          }}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
        />
      </div>
      {/* Everything else above the bg */}
      <div className="relative z-10">
        <nav className="p-6 flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center space-x-2">
            <Brain className="w-8 h-8 text-blue-400 animate-pulse" />
            <span className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent drop-shadow-lg">
              DebatoAI
            </span>
          </div>
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="sm" onClick={() => setShowAbout(true)}>
              About
            </Button>
            {!user && (
              <Button variant="outline" size="sm" onClick={onShowAuth}>
                Sign In
              </Button>
            )}
          </div>
        </nav>

        <div className="max-w-7xl mx-auto px-6 pt-16 pb-32">
          {/* Debating Banner – Two avatars with speech bubbles */}
          <div className="flex flex-col items-center justify-center w-full py-10">
            <div className="flex flex-row items-end justify-center gap-12">
              {/* User Avatar */}
              <div className="flex flex-col items-center">
                <div className="rounded-full w-20 h-20 bg-gradient-to-br from-blue-400 to-cyan-400 flex items-center justify-center text-5xl font-bold drop-shadow-xl border-4 border-slate-100/10 animate-bounce">
                  🧑‍💼
                </div>
                <span className="mt-2 text-white font-semibold text-lg">You</span>
                <div className="mt-4 px-6 py-4 bg-blue-600/80 text-slate-50 rounded-2xl shadow-lg max-w-xs text-lg font-medium animate-fade-in border border-blue-400/30 backdrop-blur-md">
                  {"Can you defend your claim with real evidence?"}
                </div>
              </div>
              {/* VS Label */}
              <span className="mx-3 text-4xl font-extrabold text-cyan-300 drop-shadow-lg animate-pulse">VS</span>
              {/* AI Avatar */}
              <div className="flex flex-col items-center">
                <div className="rounded-full w-20 h-20 bg-gradient-to-br from-fuchsia-700 to-purple-500 flex items-center justify-center text-5xl font-bold drop-shadow-xl border-4 border-white/10 animate-bounce">
                  🤖
                </div>
                <span className="mt-2 text-white font-semibold text-lg">AI</span>
                <div className="mt-4 px-6 py-4 bg-fuchsia-700/70 text-slate-50 rounded-2xl shadow-lg max-w-xs text-lg font-medium animate-fade-in border border-purple-400/30 backdrop-blur-md">
                  {"Analyzing: Historical trends support my argument."}
                </div>
              </div>
            </div>
          </div>
          
          {/* Main text/CTA */}
          <div className="text-center space-y-8 max-w-4xl mx-auto">
            <div className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-500/10 border border-blue-500/30 rounded-full">
              <Sparkles className="w-4 h-4 text-blue-400 animate-pulse" />
              <span className="text-sm text-blue-300">AI-Powered Debate Intelligence</span>
            </div>
            <h1 className="text-6xl md:text-7xl font-bold leading-tight drop-shadow-xl">
              <span className="bg-gradient-to-r from-white via-blue-100 to-cyan-200 bg-clip-text text-transparent">
                Where Logic Meets
              </span>
              <br />
              <span className="bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
                Intelligence
              </span>
            </h1>
            <p className="text-xl text-slate-200 max-w-2xl mx-auto leading-relaxed">
              Master the art of argumentation with AI-powered assistance. <br />
              Practice debates, receive real-time feedback, and elevate your persuasive skills to new heights.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-8">
              <Button size="lg" onClick={user ? onGetStarted : onShowAuth}>
                Start Debating
              </Button>
              <Button variant="outline" size="lg" onClick={() => setShowAbout(true)}>
                Explore Demo
              </Button>
            </div>
          </div>
          
          {/* Features section */}
          <div className="grid md:grid-cols-3 gap-8 mt-32 max-w-5xl mx-auto">
            <div className="text-center space-y-4 p-8 rounded-xl bg-slate-800/40 backdrop-blur-md border border-blue-900/40 hover:border-blue-400 transition-all duration-300 shadow-lg">
              <div className="w-16 h-16 mx-auto bg-gradient-to-br from-blue-500 to-cyan-400 rounded-xl flex items-center justify-center">
                <Brain className="w-8 h-8 text-white animate-pulse" />
              </div>
              <h3 className="text-xl font-bold text-white drop-shadow">AI Assistance</h3>
              <p className="text-slate-200">
                Generate powerful arguments, rebuttals, and fact-checks with advanced AI technology.
              </p>
            </div>

            <div className="text-center space-y-4 p-8 rounded-xl bg-slate-800/40 backdrop-blur-md border border-blue-900/40 hover:border-blue-400 transition-all duration-300 shadow-lg">
              <div className="w-16 h-16 mx-auto bg-gradient-to-br from-green-400 to-blue-400 rounded-xl flex items-center justify-center">
                <Target className="w-8 h-8 text-white animate-pulse" />
              </div>
              <h3 className="text-xl font-bold text-white drop-shadow">Real-Time Scoring</h3>
              <p className="text-slate-200">
                Get instant feedback on logic, evidence, emotion, and delivery as you debate.
              </p>
            </div>

            <div className="text-center space-y-4 p-8 rounded-xl bg-slate-800/40 backdrop-blur-md border border-pink-900/40 hover:border-pink-400 transition-all duration-300 shadow-lg">
              <div className="w-16 h-16 mx-auto bg-gradient-to-br from-pink-400 to-purple-400 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-8 h-8 text-white animate-pulse" />
              </div>
              <h3 className="text-xl font-bold text-white drop-shadow">Performance Analytics</h3>
              <p className="text-slate-200">
                Track your progress with detailed reports and personalized improvement suggestions.
              </p>
            </div>
          </div>
        </div>

        <Modal isOpen={showAbout} onClose={() => setShowAbout(false)} title="About DebatoAI">
          <div className="space-y-4 text-slate-200">
            <p>
              <strong className="text-white">DebatoAI</strong> is a cutting-edge debate training platform that combines artificial intelligence with proven argumentation techniques.
            </p>
            <p>
              Whether you're a student preparing for competitions, a professional honing your persuasive skills, or simply someone who enjoys intellectual discourse, DebatoAI provides the tools you need to excel.
            </p>
            <div className="pt-4">
              <h4 className="text-white font-semibold mb-2">Key Features:</h4>
              <ul className="list-disc list-inside space-y-2 text-sm">
                <li>AI-powered argument generation and rebuttal assistance</li>
                <li>Real-time performance scoring and feedback</li>
                <li>Debate against AI opponents or other users</li>
                <li>Comprehensive analytics and improvement tracking</li>
                <li>Multiple debate formats and difficulty levels</li>
                <li>Gamification with badges and leaderboards</li>
              </ul>
            </div>
          </div>
        </Modal>
      </div>
    </div>
  );
}
