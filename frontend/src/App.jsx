import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Auth from './pages/Auth';
import Assessment from './pages/Assessment';
import Result from './pages/Result';
import Dashboard from './pages/Dashboard';
import DatasetInfo from './pages/DatasetInfo';

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('mindcare_user');
    return saved ? JSON.parse(saved) : { user_id: 1, full_name: 'Demo Student', email: 'demo.student@mindcare.ai' };
  });
  const [latestResult, setLatestResult] = useState(null);

  useEffect(() => {
    if (user?.user_id) {
      fetch(`/api/assessment/latest?user_id=${user.user_id}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.has_assessment && data.assessment) {
            setLatestResult({
              ...data.assessment,
              recommendations: data.recommendations || [],
            });
          }
        })
        .catch((err) => console.log('Notice: Could not load initial assessment', err));
    }
  }, [user]);

  const handleLoginSuccess = (userData) => {
    setUser(userData);
    localStorage.setItem('mindcare_user', JSON.stringify(userData));
    setActiveTab('assessment');
  };

  const handleGuestLogin = async () => {
    try {
      const res = await fetch('/api/auth/guest', { method: 'POST' });
      const data = await res.json();
      if (res.ok) {
        handleLoginSuccess(data);
      }
    } catch (e) {
      console.error('Guest login failed', e);
      handleLoginSuccess({ user_id: 1, full_name: 'Demo Student', email: 'demo.student@mindcare.ai' });
    }
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('mindcare_user');
    setActiveTab('home');
  };

  const handleAssessmentSuccess = (result) => {
    setLatestResult(result);
    setActiveTab('result');
  };

  return (
    <div className="min-h-screen flex flex-col justify-between selection:bg-teal-500 selection:text-slate-950">
      <div>
        <Navbar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          user={user}
          onLogout={handleLogout}
          onGuestLogin={handleGuestLogin}
        />

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {activeTab === 'home' && (
            <Home
              onGetStarted={() => setActiveTab(user ? 'assessment' : 'auth')}
              onTakeAssessment={() => setActiveTab('assessment')}
            />
          )}

          {activeTab === 'auth' && (
            <Auth
              onLoginSuccess={handleLoginSuccess}
              onGuestLogin={handleGuestLogin}
            />
          )}

          {activeTab === 'assessment' && (
            <Assessment
              user={user}
              onSubmitSuccess={handleAssessmentSuccess}
            />
          )}

          {activeTab === 'result' && (
            <Result
              resultData={latestResult}
              onNavigateDashboard={() => setActiveTab('dashboard')}
              onReassess={() => setActiveTab('assessment')}
            />
          )}

          {activeTab === 'dashboard' && (
            <Dashboard
              user={user}
              onTakeAssessment={() => setActiveTab('assessment')}
            />
          )}

          {activeTab === 'info' && <DatasetInfo />}
        </main>
      </div>

      <Footer />
    </div>
  );
}
