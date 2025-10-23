import { useState, useEffect } from 'react';
import { ArrowLeft, Save, User } from 'lucide-react';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Input } from '../components/Input';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';

interface SettingsProps {
  onBack: () => void;
}

export function Settings({ onBack }: SettingsProps) {
  const { profile, refreshProfile } = useAuth();
  const [fullName, setFullName] = useState('');
  const [debateStyle, setDebateStyle] = useState('Formal');
  const [aiDifficulty, setAiDifficulty] = useState('Balanced');
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || '');
      setDebateStyle(profile.debate_style);
      setAiDifficulty(profile.ai_difficulty);
    }
  }, [profile]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;

    setSaving(true);
    setSuccess(false);

    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: fullName,
          debate_style: debateStyle,
          ai_difficulty: aiDifficulty,
          updated_at: new Date().toISOString(),
        })
        .eq('id', profile.id);

      if (error) throw error;

      await refreshProfile();
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      console.error('Error updating profile:', err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900/20 to-slate-900 text-white">
      <div className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <button
            onClick={onBack}
            className="flex items-center space-x-2 text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Dashboard</span>
          </button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Settings</h1>
          <p className="text-slate-400">Manage your profile and preferences</p>
        </div>

        <form onSubmit={handleSave} className="space-y-8">
          <Card>
            <div className="flex items-center space-x-3 mb-6">
              <User className="w-6 h-6 text-blue-400" />
              <h2 className="text-2xl font-bold">Profile Information</h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Username</label>
                <div className="px-4 py-3 bg-slate-900/30 border border-slate-700 rounded-lg text-slate-400">
                  {profile?.username}
                </div>
                <p className="mt-1 text-xs text-slate-500">Username cannot be changed</p>
              </div>

              <Input
                label="Full Name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your full name"
              />
            </div>
          </Card>

          <Card>
            <h2 className="text-2xl font-bold mb-6">Debate Preferences</h2>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Debate Style</label>
                <select
                  value={debateStyle}
                  onChange={(e) => setDebateStyle(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-900/50 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option>Formal</option>
                  <option>Creative</option>
                  <option>Technical</option>
                  <option>Conversational</option>
                </select>
                <p className="mt-2 text-sm text-slate-400">
                  Choose your preferred debate tone and approach
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">AI Opponent Difficulty</label>
                <select
                  value={aiDifficulty}
                  onChange={(e) => setAiDifficulty(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-900/50 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option>Friendly</option>
                  <option>Balanced</option>
                  <option>Aggressive</option>
                  <option>Expert</option>
                </select>
                <p className="mt-2 text-sm text-slate-400">
                  Select the challenge level for AI opponents
                </p>
              </div>
            </div>
          </Card>

          <Card>
            <h2 className="text-2xl font-bold mb-6">Statistics</h2>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-slate-900/30 rounded-lg">
                <div className="text-2xl font-bold text-blue-400 mb-1">{profile?.total_debates || 0}</div>
                <div className="text-xs text-slate-400">Total Debates</div>
              </div>
              <div className="text-center p-4 bg-slate-900/30 rounded-lg">
                <div className="text-2xl font-bold text-green-400 mb-1">{profile?.wins || 0}</div>
                <div className="text-xs text-slate-400">Wins</div>
              </div>
              <div className="text-center p-4 bg-slate-900/30 rounded-lg">
                <div className="text-2xl font-bold text-purple-400 mb-1">
                  {profile?.total_debates && profile?.wins
                    ? Math.round((profile.wins / profile.total_debates) * 100)
                    : 0}
                  %
                </div>
                <div className="text-xs text-slate-400">Win Rate</div>
              </div>
              <div className="text-center p-4 bg-slate-900/30 rounded-lg">
                <div className="text-2xl font-bold text-cyan-400 mb-1">
                  {profile?.avg_score?.toFixed(1) || '0.0'}
                </div>
                <div className="text-xs text-slate-400">Avg Score</div>
              </div>
            </div>
          </Card>

          {success && (
            <div className="p-4 bg-green-500/10 border border-green-500 rounded-lg text-green-400 text-center">
              Settings saved successfully!
            </div>
          )}

          <div className="flex justify-end">
            <Button type="submit" size="lg" isLoading={saving}>
              <Save className="w-5 h-5 mr-2" />
              Save Changes
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
