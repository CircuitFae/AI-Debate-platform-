import { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Landing } from './pages/Landing';
import { Dashboard } from './pages/Dashboard';
import { LiveDebate } from './pages/LiveDebate';
import { Results } from './pages/Results';
import { Settings } from './pages/Settings';
import { AuthModal } from './components/AuthModal';

type Page = 'landing' | 'dashboard' | 'debate' | 'results' | 'settings';

function AppContent() {
  const { user, loading } = useAuth();
  const [currentPage, setCurrentPage] = useState<Page>('landing');
  const [currentDebateId, setCurrentDebateId] = useState<string | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900/20 to-slate-900 flex items-center justify-center text-white">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  if (!user && currentPage !== 'landing') {
    setCurrentPage('landing');
  }

  const handleStartDebate = (debateId: string) => {
    setCurrentDebateId(debateId);
    setCurrentPage('debate');
  };

  const handleViewResults = (debateId: string) => {
    setCurrentDebateId(debateId);
    setCurrentPage('results');
  };

  const handleCompleteDebate = (debateId: string) => {
    setCurrentDebateId(debateId);
    setCurrentPage('results');
  };

  return (
    <>
      {currentPage === 'landing' && (
        <Landing
          onGetStarted={() => setCurrentPage('dashboard')}
          onShowAuth={() => setShowAuthModal(true)}
        />
      )}

      {currentPage === 'dashboard' && user && (
        <Dashboard
          onStartDebate={handleStartDebate}
          onViewResults={handleViewResults}
          onSettings={() => setCurrentPage('settings')}
        />
      )}

      {currentPage === 'debate' && currentDebateId && (
        <LiveDebate
          debateId={currentDebateId}
          onBack={() => setCurrentPage('dashboard')}
          onComplete={handleCompleteDebate}
        />
      )}

      {currentPage === 'results' && currentDebateId && (
        <Results
          debateId={currentDebateId}
          onBack={() => setCurrentPage('dashboard')}
        />
      )}

      {currentPage === 'settings' && (
        <Settings onBack={() => setCurrentPage('dashboard')} />
      )}

      <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} />
    </>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
