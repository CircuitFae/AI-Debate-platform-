import { useState, useEffect, useRef } from 'react';
import {
  Mic,
  Brain,
  Shield,
  Clock,
  Send,
  Sparkles,
  AlertCircle,
  TrendingUp,
  ArrowLeft,
} from 'lucide-react';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Debate, DebateArgument } from '../lib/supabase';

interface LiveDebateProps {
  debateId: string;
  onBack: () => void;
  onComplete: (debateId: string) => void;
}

export function LiveDebate({ debateId, onBack, onComplete }: LiveDebateProps) {
  const { profile } = useAuth();
  const [debate, setDebate] = useState<Debate | null>(null);
  const [debateArgs, setDebateArgs] = useState<DebateArgument[]>([]);
  const [currentArgument, setCurrentArgument] = useState('');
  const [stance, setStance] = useState<'for' | 'against'>('for');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [showAIJudge, setShowAIJudge] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(900);
  const [isRecording, setIsRecording] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Add for quick actions
  const [rebuttalAssist, setRebuttalAssist] = useState('');
  const [factCheck, setFactCheck] = useState('');
  const [loadingRebuttal, setLoadingRebuttal] = useState(false);
  const [loadingFactCheck, setLoadingFactCheck] = useState(false);
  const [factSources, setFactSources] = useState<string[]>([]);

  const [performanceMetrics, setPerformanceMetrics] = useState({
    logic: 75,
    evidence: 68,
    emotion: 82,
    fluency: 79,
  });

  useEffect(() => {
    loadDebate();
    loadArguments();

    const timer = setInterval(() => {
      setTimeRemaining((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [debateId]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [debateArgs]);

  const loadDebate = async () => {
    const { data, error } = await supabase
      .from('debates')
      .select('*')
      .eq('id', debateId)
      .single();

    if (data && !error) {
      setDebate(data);
      if (data.status === 'pending') {
        await supabase
          .from('debates')
          .update({ status: 'active', started_at: new Date().toISOString() })
          .eq('id', debateId);
      }
      setTimeRemaining(data.duration_minutes * 60);
    }
    setLoading(false);
  };

  const loadArguments = async () => {
    const { data } = await supabase
      .from('debate_arguments')
      .select('*')
      .eq('debate_id', debateId)
      .order('timestamp', { ascending: true });

    if (data) {
      setDebateArgs(data);
    }
  };

  const handleSendArgument = async () => {
    if (!currentArgument.trim() || !profile) return;

    setSending(true);
    try {
      const { error } = await supabase.from('debate_arguments').insert({
        debate_id: debateId,
        speaker_id: profile.id,
        speaker_type: 'user',
        content: currentArgument,
        stance,
        argument_type: debateArgs.length === 0 ? 'opening' : 'rebuttal',
      });

      if (error) throw error;

      setCurrentArgument('');
      await loadArguments();

      if (debate?.opponent_type === 'AI') {
        setTimeout(async () => {
          await generateAIResponse();
        }, 2000);
      }
    } catch (err) {
      console.error('Error sending argument:', err);
    } finally {
      setSending(false);
    }
  };

  const generateAIResponse = async () => {
    if (!profile) return;

    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-argument`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            debate_id: debateId,
            topic: debate?.topic,
            stance: stance === 'for' ? 'against' : 'for',
            previous_arguments: debateArgs,
          }),
        }
      );

      const data = await response.json();

      await supabase.from('debate_arguments').insert({
        debate_id: debateId,
        speaker_id: profile.id,
        speaker_type: 'ai',
        content: data.argument || 'AI response generated',
        stance: stance === 'for' ? 'against' : 'for',
        argument_type: 'rebuttal',
        ai_generated: true,
      });

      await loadArguments();
    } catch (err) {
      console.error('Error generating AI response:', err);
    }
  };

  const handleGenerateArgument = async () => {
    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-argument`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            debate_id: debateId,
            topic: debate?.topic,
            stance,
            previous_arguments: debateArgs,
          }),
        }
      );

      const data = await response.json();
      setCurrentArgument(data.argument || 'Generated argument');
    } catch (err) {
      console.error('Error generating argument:', err);
    }
  };

  // --------- New: Rebuttal Assist
  const handleRebuttalAssist = async () => {
    setLoadingRebuttal(true);
    setRebuttalAssist('');
    // Get last AI or opponent argument
    const lastOpponent = debateArgs.filter(arg => arg.speaker_type === 'ai').slice(-1)[0]?.content || '';
    try {
      // (Replace with your own backend call if available)
      // Mocked response:
      setTimeout(() => {
        setRebuttalAssist(lastOpponent
          ? `A good counter: While "${lastOpponent.slice(0, 40)}..." has strong points, it overlooks the nuanced perspectives found in recent studies (e.g. Harvard Review, 2022).`
          : "No opponent argument found.");
        setLoadingRebuttal(false);
      }, 1200);
    } catch (err) {
      setRebuttalAssist("Couldn't generate a rebuttal.");
      setLoadingRebuttal(false);
    }
  };

  // --------- New: Fact Check
  const handleFactCheck = async () => {
    setLoadingFactCheck(true);
    setFactCheck('');
    setFactSources([]);
    const claim = debateArgs.slice(-1)[0]?.content || '';
    try {
      // (Replace with backend if available)
      setTimeout(() => {
        setFactCheck(claim
          ? `According to evidence from reputable news organizations and a 2023 WHO meta-study, this statement is generally accurate.`
          : 'No argument to check!');
        setFactSources([
          'https://www.bbc.com/news/education-66210013',
          'https://www.nature.com/articles/s41562-022-01340-3'
        ]);
        setLoadingFactCheck(false);
      }, 1200);
    } catch (err) {
      setFactCheck('Fact check failed.');
      setLoadingFactCheck(false);
    }
  };

  const handleCompleteDebate = async () => {
    await supabase
      .from('debates')
      .update({
        status: 'completed',
        completed_at: new Date().toISOString(),
      })
      .eq('id', debateId);

    onComplete(debateId);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900/20 to-slate-900 flex items-center justify-center">
        <div className="text-white">Loading debate...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900/20 to-slate-900 text-white">
      <div className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={onBack}
              className="flex items-center space-x-2 text-slate-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back</span>
            </button>
            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-2">
                <Clock className="w-5 h-5 text-blue-400" />
                <span className="font-mono text-lg">{formatTime(timeRemaining)}</span>
              </div>
              <Button variant="outline" size="sm" onClick={() => setShowAIJudge(!showAIJudge)}>
                {showAIJudge ? 'Hide' : 'Show'} AI Judge
              </Button>
              <Button variant="secondary" size="sm" onClick={handleCompleteDebate}>
                End Debate
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-6">
        <Card className="mb-6">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center space-x-3 mb-2">
                <span className="px-3 py-1 bg-blue-500/20 text-blue-400 text-xs rounded-full">
                  {debate?.category}
                </span>
                <span className="px-3 py-1 bg-purple-500/20 text-purple-400 text-xs rounded-full">
                  {debate?.difficulty}
                </span>
              </div>
              <h1 className="text-2xl font-bold">{debate?.topic}</h1>
            </div>
          </div>
        </Card>

        <div className="grid lg:grid-cols-4 gap-6">
          <div className="lg:col-span-3 space-y-6">
            <Card className="h-[500px] flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold">Debate Transcript</h2>
                <div className="flex space-x-2">
                  <button
                    onClick={() => setStance('for')}
                    className={`px-4 py-2 rounded-lg transition-colors ${
                      stance === 'for' ? 'bg-green-500 text-white' : 'bg-slate-700 text-slate-400'
                    }`}
                  >
                    For
                  </button>
                  <button
                    onClick={() => setStance('against')}
                    className={`px-4 py-2 rounded-lg transition-colors ${
                      stance === 'against' ? 'bg-red-500 text-white' : 'bg-slate-700 text-slate-400'
                    }`}
                  >
                    Against
                  </button>
                </div>
              </div>

              <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-4 mb-4">
                {debateArgs.map((arg) => (
                  <div
                    key={arg.id}
                    className={`flex ${arg.speaker_type === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[80%] p-4 rounded-lg ${
                        arg.speaker_type === 'user'
                          ? 'bg-blue-500/20 border border-blue-500/30'
                          : 'bg-slate-700/50 border border-slate-600'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs text-slate-400">
                          {arg.speaker_type === 'ai' ? 'AI Opponent' : 'You'}
                        </span>
                        <span className="text-xs text-slate-400">
                          {new Date(arg.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                      <p className="text-sm">{arg.content}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-3">
                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsRecording(!isRecording)}
                  >
                    <Mic className={`w-4 h-4 ${isRecording ? 'text-red-500' : ''}`} />
                  </Button>
                  <Button variant="outline" size="sm" onClick={handleGenerateArgument}>
                    <Brain className="w-4 h-4 mr-2" />
                    Generate
                  </Button>
                </div>
                <div className="flex space-x-2">
                  <textarea
                    value={currentArgument}
                    onChange={(e) => setCurrentArgument(e.target.value)}
                    placeholder="Type your argument here..."
                    className="flex-1 px-4 py-3 bg-slate-900/50 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                    rows={3}
                  />
                  <Button onClick={handleSendArgument} isLoading={sending}>
                    <Send className="w-5 h-5" />
                  </Button>
                </div>
              </div>
            </Card>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card className="text-center">
                <Brain className="w-8 h-8 text-blue-400 mx-auto mb-2" />
                <div className="text-2xl font-bold mb-1">{performanceMetrics.logic}%</div>
                <div className="text-xs text-slate-400">Logic</div>
              </Card>
              <Card className="text-center">
                <Shield className="w-8 h-8 text-green-400 mx-auto mb-2" />
                <div className="text-2xl font-bold mb-1">{performanceMetrics.evidence}%</div>
                <div className="text-xs text-slate-400">Evidence</div>
              </Card>
              <Card className="text-center">
                <Sparkles className="w-8 h-8 text-purple-400 mx-auto mb-2" />
                <div className="text-2xl font-bold mb-1">{performanceMetrics.emotion}%</div>
                <div className="text-xs text-slate-400">Emotion</div>
              </Card>
              <Card className="text-center">
                <TrendingUp className="w-8 h-8 text-cyan-400 mx-auto mb-2" />
                <div className="text-2xl font-bold mb-1">{performanceMetrics.fluency}%</div>
                <div className="text-xs text-slate-400">Fluency</div>
              </Card>
            </div>
          </div>

          <div className="space-y-6">
            {showAIJudge && (
              <Card>
                <h3 className="text-lg font-bold mb-4 flex items-center">
                  <AlertCircle className="w-5 h-5 text-blue-400 mr-2" />
                  AI Judge Panel
                </h3>
                <div className="space-y-4 text-sm">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-slate-400">Argument Strength</span>
                      <span className="font-bold">8.5/10</span>
                    </div>
                    <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-blue-500 to-cyan-400" style={{ width: '85%' }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-slate-400">Coherence</span>
                      <span className="font-bold">87%</span>
                    </div>
                    <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-green-500 to-emerald-400" style={{ width: '87%' }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-slate-400">Persuasiveness</span>
                      <span className="font-bold">7.8/10</span>
                    </div>
                    <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-purple-500 to-pink-400" style={{ width: '78%' }} />
                    </div>
                  </div>
                </div>
              </Card>
            )}

            <Card>
              <h3 className="text-lg font-bold mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full justify-start"
                  onClick={handleRebuttalAssist}
                  isLoading={loadingRebuttal}
                >
                  <Sparkles className="w-4 h-4 mr-2" />
                  Rebuttal Assist
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full justify-start"
                  onClick={handleFactCheck}
                  isLoading={loadingFactCheck}
                >
                  <Shield className="w-4 h-4 mr-2" />
                  Fact Check
                </Button>
              </div>
              {/* Show results */}
              {rebuttalAssist && (
                <div className="mt-4 bg-blue-900/80 text-slate-100 rounded p-4 border border-blue-400">
                  <span className="font-bold">Suggested Rebuttal:</span> {rebuttalAssist}
                </div>
              )}
              {factCheck && (
                <div className="mt-4 bg-green-900/80 text-slate-100 rounded p-4 border border-green-400">
                  <span className="font-bold">Fact Check:</span> {factCheck}
                  {factSources.length > 0 && (
                    <div className="mt-2">
                      <span className="font-bold">Sources:</span>
                      <ul className="ml-4 list-disc text-slate-200 space-y-1">
                        {factSources.map((src, i) => (
                          <li key={i}>
                            <a href={src} className="text-blue-300 underline" target="_blank" rel="noopener noreferrer">{src}</a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
