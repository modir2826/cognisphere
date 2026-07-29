import React, { useContext, useState, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

import { ConfidenceAccuracyChart } from '../components/Dashboard/ConfidenceAccuracyChart';
import { FocusTimeline } from '../components/Dashboard/FocusTimeline';
import { CognitiveStateCard } from '../components/Dashboard/CognitiveStateCard';
import { WeakTopicsPanel } from '../components/Dashboard/WeakTopicsPanel';
import { RevisionQueue } from '../components/Revision/RevisionQueue';
import { SessionHeatmap } from '../components/SessionReplay/SessionHeatmap';

export const DashboardPage = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [topic, setTopic] = useState('Data Structures');
  const [loadingQuiz, setLoadingQuiz] = useState(false);
  
  const [profile, setProfile] = useState(null);
  const [percentiles, setPercentiles] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(true);

  useEffect(() => {
    const fetchProfileData = async () => {
      if (user) {
        try {
          const [profRes, percRes] = await Promise.all([
            api.get(`/cognitive/profile/${user._id}`),
            api.get(`/cognitive/percentile/${user._id}`)
          ]);
          setProfile(profRes.data);
          setPercentiles(percRes.data);
        } catch (err) {
          console.error(err);
        } finally {
          setLoadingProfile(false);
        }
      }
    };
    fetchProfileData();
  }, [user]);

  const handleStartQuiz = async () => {
    setLoadingQuiz(true);
    try {
      // Just navigate, WarmupScreen will intercept if needed.
      navigate(`/quiz?topic=${encodeURIComponent(topic)}`);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingQuiz(false);
    }
  };

  const baseline = user?.cognitiveProfile;

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Welcome, {user?.name}</h1>
            <p className="text-gray-500">Cognisphere Adaptive Learning Dashboard</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          {/* Left Column: Actions & Revision */}
          <div className="col-span-1 space-y-8">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <h2 className="text-xl font-semibold mb-4">Start a new session</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Select Topic</label>
                  <select 
                    className="mt-1 block w-full rounded-md border-gray-300 py-2 pl-3 pr-10 text-base focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm ring-1 ring-inset ring-gray-300"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                  >
                    <option value="Data Structures">Data Structures</option>
                    <option value="DBMS">DBMS</option>
                    <option value="Operating Systems">Operating Systems</option>
                  </select>
                </div>
                <button
                  onClick={handleStartQuiz}
                  disabled={loadingQuiz}
                  className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
                >
                  {loadingQuiz ? 'Starting...' : 'Start Adaptive Quiz'}
                </button>
              </div>
            </div>

            <RevisionQueue userId={user?._id} />

          </div>

          {/* Right Column: Analytics */}
          <div className="col-span-1 lg:col-span-3 space-y-8">
            {loadingProfile ? (
              <div className="h-64 flex items-center justify-center bg-white rounded-xl shadow-sm border border-gray-100">
                <span className="animate-pulse text-gray-400">Loading insights...</span>
              </div>
            ) : profile && profile.attemptHistory.length > 0 ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <CognitiveStateCard 
                    dominantState={profile.dominantState} 
                    stateCounts={profile.stateCounts}
                    avgAccuracy={profile.avgAccuracy}
                    avgConfidence={profile.avgConfidence}
                    fakeUnderstandingCount={profile.fakeUnderstandingCount}
                  />
                  <WeakTopicsPanel weakTopics={profile.weakTopics} percentiles={percentiles} />
                </div>
                
                <SessionHeatmap userId={user?._id} />
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <ConfidenceAccuracyChart attemptHistory={profile.attemptHistory} />
                  <FocusTimeline cognitiveStateHistory={profile.cognitiveStateHistory} />
                </div>
              </>
            ) : (
              <div className="h-full min-h-[300px] flex flex-col items-center justify-center bg-white rounded-xl shadow-sm border border-gray-100 p-8 text-center">
                <div className="text-4xl mb-4">🚀</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No Data Yet</h3>
                <p className="text-gray-500 max-w-md">
                  Complete your first adaptive quiz to unlock deep cognitive insights, focus timelines, and performance analytics.
                </p>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};
