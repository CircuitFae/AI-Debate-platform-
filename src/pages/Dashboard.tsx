import { useState, useEffect } from 'react';
import { Plus, Users, History, Settings, LogOut, Trophy, Brain, Clock } from 'lucide-react';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Modal } from '../components/Modal';
import { Input } from '../components/Input';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Debate } from '../lib/supabase';

interface DashboardProps {
  onStartDebate: (debateId: string) => void;
  onViewResults: (debateId: string) => void;
  onSettings: () => void;
}

export function Dashboard({ onStartDebate, onViewResults, onSettings }: DashboardProps) {
  const { profile, signOut } = useAuth();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [activeDebates, setActiveDebates] = useState<Debate[]>([]);
  const [pastDebates, setPastDebates] = useState<Debate[]>([]);
  const [showPastDebates, setShowPastDebates] = useState(false);
  const [loading, setLoading] = useState(true);

  const [topic, setTopic] = useState('');
  const [category, setCategory] = useState('Social');
  const [difficulty, setDifficulty] = useState('Beginner');
  const [opponentType, setOpponentType] = useState('AI');
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    loadDebates();
  }, []);

  const loadDebates = async () => {
    setLoading(true);
    const { data: active } = await supabase
      .from('debates')
      .select('*')
      .in('status', ['pending', 'active'])
      .order('created_at', { ascending: false });

    const { data: completed } = await supabase
      .from('debates')
      .select('*')
      .eq('status', 'completed')
      .order('completed_at', { ascending: false })
      .limit(10);

    if (active) setActiveDebates(active);
    if (completed) setPastDebates(completed);
    setLoading(false);
  };

  const handleCreateDebate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;

    setCreating(true);
    try {
      const { data, error } = await supabase
        .from('debates')
        .insert({
          topic,
          category,
          difficulty,
          opponent_type: opponentType,
          creator_id: profile.id,
          status: 'pending',
        })
        .select()
        .single();

      if (error) throw error;

      if (data) {
        setShowCreateModal(false);
        onStartDebate(data.id);
      }
    } catch (err) {
      console.error('Error creating debate:', err);
    } finally {
      setCreating(false);
    }
  };

  // Helper to calculate average time of completed debates
  function getAvgTime(pastDebates: Debate[]) {
    // expects created_at and completed_at fields
    if (!pastDebates.length) return 0;
    let totalMs = 0;
    let count = 0;
    for (const debate of pastDebates) {
      if (debate.completed_at && debate.created_at) {
        const start = new Date(debate.created_at).getTime();
        const end = new Date(debate.completed_at).getTime();
        if (!isNaN(start) && !isNaN(end) && end > start) {
          totalMs += (end - start);
          count++;
        }
      }
    }
    return count ? Math.round(totalMs / count / 60000) : 0; // minutes
  }
  const avgTime = getAvgTime(pastDebates);

  // Responsive total debate count
  const totalDebatesCount = activeDebates.length + pastDebates.length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900/20 to-slate-900 text-white">
      <nav className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Brain className="w-8 h-8 text-blue-400" />
            <span className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
              DebatoAI
            </span>
          </div>
          <div className="flex items-center space-x-4">
            <button
              onClick={onSettings}
              className="flex items-center space-x-2 px-4 py-2 hover:bg-slate-800 rounded-lg transition-colors"
            >
              <Settings className="w-5 h-5" />
              <span className="hidden sm:inline text-slate-100">{profile?.username}</span>
            </button>
            <button
              onClick={signOut}
              className="flex items-center space-x-2 px-4 py-2 hover:bg-slate-800 rounded-lg transition-colors text-slate-400 hover:text-white"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="mb-12">
          <h1 className="text-4xl font-bold mb-2 text-white">Welcome back, {profile?.username}</h1>
          <p className="text-slate-300">Ready to sharpen your debate skills?</p>
        </div>

        {/* Stats cards, updated */}
        <div className="grid md:grid-cols-4 gap-6 mb-12">
          <Card className="text-center">
            <Trophy className="w-12 h-12 text-yellow-400 mx-auto mb-4" />
            <div className="text-3xl font-bold text-slate-100 mb-1">{totalDebatesCount}</div>
            <div className="text-slate-300">Total Debates</div>
          </Card>
          <Card className="text-center">
            <Trophy className="w-12 h-12 text-green-400 mx-auto mb-4" />
            <div className="text-3xl font-bold text-slate-100 mb-1">{profile?.wins || 0}</div>
            <div className="text-slate-300">Wins</div>
          </Card>
          <Card className="text-center">
            <Brain className="w-12 h-12 text-blue-400 mx-auto mb-4" />
            <div className="text-3xl font-bold text-slate-100 mb-1">{profile?.avg_score?.toFixed(1) || '0.0'}</div>
            <div className="text-slate-300">Avg Score</div>
          </Card>
          <Card className="text-center">
            <Clock className="w-12 h-12 text-purple-400 mx-auto mb-4" />
            <div className="text-3xl font-bold text-slate-100 mb-1">{avgTime} min</div>
            <div className="text-slate-300">Avg Time</div>
          </Card>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card hoverable onClick={() => setShowCreateModal(true)} className="flex flex-col items-center justify-center py-12">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center mb-4">
              <Plus className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-bold mb-2 text-white">Create Debate</h3>
            <p className="text-slate-300 text-sm text-center">Start a new debate on any topic</p>
          </Card>

          <Card hoverable onClick={() => setShowJoinModal(true)} className="flex flex-col items-center justify-center py-12">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-500 to-pink-400 flex items-center justify-center mb-4">
              <Users className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-bold mb-2 text-white">Join Debate</h3>
            <p className="text-slate-300 text-sm text-center">
              {activeDebates.length > 0 ? `${activeDebates.length} active debates` : 'No active debates'}
            </p>
          </Card>

          <Card hoverable onClick={() => setShowPastDebates(true)} className="flex flex-col items-center justify-center py-12">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-green-500 to-emerald-400 flex items-center justify-center mb-4">
              <History className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-bold mb-2 text-white">Past Debates</h3>
            <p className="text-slate-300 text-sm text-center">View your debate history</p>
          </Card>
        </div>

        {/* Active Debates List (unchanged) */}
        {activeDebates.length > 0 && (
          <div className="mt-12">
            <h2 className="text-2xl font-bold mb-6 text-white">Active Debates</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {activeDebates.map((debate) => (
                <Card key={debate.id} hoverable onClick={() => onStartDebate(debate.id)}>
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <span className="px-3 py-1 bg-blue-500/20 text-blue-400 text-xs rounded-full">
                        {debate.category}
                      </span>
                      <span className="px-3 py-1 bg-green-500/20 text-green-400 text-xs rounded-full">
                        {debate.status}
                      </span>
                    </div>
                    <h3 className="font-bold text-lg text-white line-clamp-2">{debate.topic}</h3>
                    <div className="flex items-center justify-between text-sm text-slate-300">
                      <span>{debate.difficulty}</span>
                      <span>{debate.opponent_type}</span>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Create Debate Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Create New Debate"
      >
        <form onSubmit={handleCreateDebate} className="space-y-4">
          <Input
            label="Debate Topic"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="e.g., Should AI replace human jobs?"
            required
          />
          <div>
            <label className="block text-sm font-medium text-slate-100 mb-2">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-4 py-3 bg-slate-900/50 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option>Social</option>
              <option>Technology</option>
              <option>Politics</option>
              <option>Science</option>
              <option>Philosophy</option>
              <option>Economics</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-100 mb-2">Difficulty</label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="w-full px-4 py-3 bg-slate-900/50 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option>Beginner</option>
              <option>Intermediate</option>
              <option>Expert</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-100 mb-2">Opponent Type</label>
            <select
              value={opponentType}
              onChange={(e) => setOpponentType(e.target.value)}
              className="w-full px-4 py-3 bg-slate-900/50 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option>AI</option>
              <option>Human</option>
            </select>
          </div>
          <Button type="submit" className="w-full" isLoading={creating}>
            Start Debate
          </Button>
        </form>
      </Modal>

      {/* Join Debate Modal */}
      <Modal
        isOpen={showJoinModal}
        onClose={() => setShowJoinModal(false)}
        title="Active Debates"
        size="lg"
      >
        {activeDebates.length === 0 ? (
          <p className="text-center text-slate-300 py-8">No active debates available!</p>
        ) : (
          <div className="space-y-6">
            {activeDebates.map(debate => (
              <Card key={debate.id} hoverable>
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-bold text-white">{debate.topic}</h4>
                    <div className="flex items-center space-x-2 text-xs text-slate-300 mt-1">
                      <span>{debate.category}</span>
                      <span>•</span>
                      <span>{debate.difficulty}</span>
                      <span>•</span>
                      <span>{debate.opponent_type}</span>
                    </div>
                  </div>
                  <Button size="sm" onClick={() => { setShowJoinModal(false); onStartDebate(debate.id); }}>
                    Join
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </Modal>

      {/* Past Debates Modal unchanged, just text readability */}
      <Modal
        isOpen={showPastDebates}
        onClose={() => setShowPastDebates(false)}
        title="Past Debates"
        size="lg"
      >
        {pastDebates.length === 0 ? (
          <p className="text-center text-slate-300 py-8">No past debates yet. Start your first debate!</p>
        ) : (
          <div className="space-y-4">
            {pastDebates.map((debate) => (
              <Card key={debate.id} hoverable onClick={() => onViewResults(debate.id)}>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="font-bold mb-2 text-white">{debate.topic}</h3>
                    <div className="flex items-center space-x-3 text-sm text-slate-300">
                      <span>{debate.category}</span>
                      <span>•</span>
                      <span>{new Date(debate.completed_at || '').toLocaleDateString()}</span>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm">View Results</Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
}
