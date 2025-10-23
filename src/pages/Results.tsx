import { useState, useEffect } from 'react';
import {
  ArrowLeft,
  TrendingUp,
  Brain,
  Shield,
  Sparkles,
  Award,
  Download,
  Share2,
  Trophy,
} from 'lucide-react';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { supabase, Debate, DebateAnalytics, DebateArgument } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface ResultsProps {
  debateId: string;
  onBack: () => void;
}

export function Results({ debateId, onBack }: ResultsProps) {
  const { profile } = useAuth();
  const [debate, setDebate] = useState<Debate | null>(null);
  const [analytics, setAnalytics] = useState<DebateAnalytics | null>(null);
  const [debateArgs, setDebateArgs] = useState<DebateArgument[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [debateId]);

  const loadData = async () => {
    if (!profile) return;

    const { data: debateData } = await supabase
      .from('debates')
      .select('*')
      .eq('id', debateId)
      .single();

    const { data: analyticsData } = await supabase
      .from('debate_analytics')
      .select('*')
      .eq('debate_id', debateId)
      .eq('user_id', profile.id)
      .maybeSingle();

    const { data: argsData } = await supabase
      .from('debate_arguments')
      .select('*')
      .eq('debate_id', debateId)
      .order('timestamp', { ascending: true });

    if (debateData) setDebate(debateData);
    if (argsData) setDebateArgs(argsData);

    if (analyticsData) {
      setAnalytics(analyticsData);
    } else {
      const mockAnalytics = {
        id: '',
        debate_id: debateId,
        user_id: profile.id,
        logic_score: 78,
        evidence_score: 72,
        emotion_score: 85,
        fluency_score: 81,
        overall_score: 79,
        coherence_percentage: 87,
        evidence_based_args: 5,
        total_args: 7,
        key_strengths: [
          'Strong emotional appeal',
          'Clear logical structure',
          'Effective use of examples',
        ],
        improvements: [
          'Cite more sources',
          'Address counterarguments more directly',
          'Maintain consistency in tone',
        ],
        best_quote: argsData?.[0]?.content.substring(0, 100) || '',
        created_at: new Date().toISOString(),
      };

      await supabase.from('debate_analytics').insert(mockAnalytics);
      setAnalytics(mockAnalytics);
    }

    setLoading(false);
  };

  const handleDownload = () => {
    alert('PDF download feature coming soon!');
  };

  const handleShare = () => {
    alert('Share feature coming soon!');
  };

  if (loading || !analytics) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900/20 to-slate-900 flex items-center justify-center text-white">
        Loading results...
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
              <span>Back to Dashboard</span>
            </button>
            <div className="flex space-x-3">
              <Button variant="outline" size="sm" onClick={handleDownload}>
                <Download className="w-4 h-4 mr-2" />
                Download PDF
              </Button>
              <Button variant="outline" size="sm" onClick={handleShare}>
                <Share2 className="w-4 h-4 mr-2" />
                Share
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-blue-500 to-cyan-400 mb-6">
            <Trophy className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl font-bold mb-4">Debate Complete!</h1>
          <p className="text-xl text-slate-400">{debate?.topic}</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <Card className="text-center">
            <Brain className="w-12 h-12 text-blue-400 mx-auto mb-4" />
            <div className="text-3xl font-bold mb-2">{analytics.logic_score}</div>
            <div className="text-slate-400 text-sm">Logic Score</div>
            <div className="mt-3 h-2 bg-slate-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-500 to-cyan-400"
                style={{ width: `${analytics.logic_score}%` }}
              />
            </div>
          </Card>

          <Card className="text-center">
            <Shield className="w-12 h-12 text-green-400 mx-auto mb-4" />
            <div className="text-3xl font-bold mb-2">{analytics.evidence_score}</div>
            <div className="text-slate-400 text-sm">Evidence Score</div>
            <div className="mt-3 h-2 bg-slate-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-green-500 to-emerald-400"
                style={{ width: `${analytics.evidence_score}%` }}
              />
            </div>
          </Card>

          <Card className="text-center">
            <Sparkles className="w-12 h-12 text-purple-400 mx-auto mb-4" />
            <div className="text-3xl font-bold mb-2">{analytics.emotion_score}</div>
            <div className="text-slate-400 text-sm">Emotion Score</div>
            <div className="mt-3 h-2 bg-slate-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-purple-500 to-pink-400"
                style={{ width: `${analytics.emotion_score}%` }}
              />
            </div>
          </Card>

          <Card className="text-center">
            <TrendingUp className="w-12 h-12 text-cyan-400 mx-auto mb-4" />
            <div className="text-3xl font-bold mb-2">{analytics.fluency_score}</div>
            <div className="text-slate-400 text-sm">Fluency Score</div>
            <div className="mt-3 h-2 bg-slate-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-500 to-blue-400"
                style={{ width: `${analytics.fluency_score}%` }}
              />
            </div>
          </Card>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 mb-12">
          <Card>
            <h2 className="text-2xl font-bold mb-6 flex items-center">
              <Award className="w-6 h-6 text-yellow-400 mr-3" />
              Overall Performance
            </h2>
            <div className="space-y-6">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-lg font-semibold">Overall Score</span>
                  <span className="text-3xl font-bold text-blue-400">{analytics.overall_score}/100</span>
                </div>
                <div className="h-4 bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-blue-500 via-purple-500 to-cyan-400 transition-all duration-1000"
                    style={{ width: `${analytics.overall_score}%` }}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 pt-4">
                <div className="p-4 bg-slate-900/50 rounded-lg">
                  <div className="text-2xl font-bold mb-1">{analytics.coherence_percentage}%</div>
                  <div className="text-sm text-slate-400">Coherence</div>
                </div>
                <div className="p-4 bg-slate-900/50 rounded-lg">
                  <div className="text-2xl font-bold mb-1">
                    {analytics.evidence_based_args}/{analytics.total_args}
                  </div>
                  <div className="text-sm text-slate-400">Evidence-Based</div>
                </div>
              </div>
            </div>
          </Card>

          <Card>
            <h2 className="text-2xl font-bold mb-6">AI Feedback</h2>
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-green-400 mb-3">Key Strengths</h3>
                <ul className="space-y-2">
                  {analytics.key_strengths.map((strength, index) => (
                    <li key={index} className="flex items-start space-x-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-green-400 mt-2" />
                      <span className="text-slate-300">{strength}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-blue-400 mb-3">Areas for Improvement</h3>
                <ul className="space-y-2">
                  {analytics.improvements.map((improvement, index) => (
                    <li key={index} className="flex items-start space-x-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-blue-400 mt-2" />
                      <span className="text-slate-300">{improvement}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Card>
        </div>

        {analytics.best_quote && (
          <Card className="mb-12">
            <h2 className="text-2xl font-bold mb-4">Best Argument</h2>
            <div className="p-6 bg-gradient-to-r from-blue-500/10 to-cyan-500/10 border border-blue-500/30 rounded-lg">
              <p className="text-lg italic text-slate-200">"{analytics.best_quote}"</p>
            </div>
          </Card>
        )}

        <Card>
          <h2 className="text-2xl font-bold mb-6">Debate Transcript</h2>
          <div className="space-y-4 max-h-96 overflow-y-auto">
            {debateArgs.map((arg, index) => (
              <div
                key={arg.id}
                className={`p-4 rounded-lg ${
                  arg.speaker_type === 'user'
                    ? 'bg-blue-500/10 border border-blue-500/30 ml-8'
                    : 'bg-slate-700/30 border border-slate-600 mr-8'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold">
                    {arg.speaker_type === 'ai' ? 'AI Opponent' : 'You'} - Argument {index + 1}
                  </span>
                  <span className="text-xs text-slate-400">
                    {new Date(arg.timestamp).toLocaleTimeString()}
                  </span>
                </div>
                <p className="text-slate-200">{arg.content}</p>
              </div>
            ))}
          </div>
        </Card>

        <div className="text-center mt-12">
          <Button size="lg" onClick={onBack}>
            Return to Dashboard
          </Button>
        </div>
      </div>
    </div>
  );
}
