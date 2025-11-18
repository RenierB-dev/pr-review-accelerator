import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ReviewerSuggestions } from './ReviewerSuggestions';
import { MetricsDashboard } from './MetricsDashboard';
import { Settings } from './Settings';
import { GitHubAPI } from '@/api/github';
import { ReviewerSuggestionEngine } from '@/utils/reviewerSuggestion';
import { MetricsCalculator } from '@/utils/metrics';
import { ReviewerSuggestion, TeamMetrics, UserMetrics, PullRequest, FileChange } from '@/types';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

type Tab = 'suggestions' | 'metrics' | 'settings';

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<Tab>('suggestions');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [token, setToken] = useState<string>('');

  const [suggestions, setSuggestions] = useState<ReviewerSuggestion[]>([]);
  const [teamMetrics, setTeamMetrics] = useState<TeamMetrics | null>(null);
  const [userMetrics, setUserMetrics] = useState<UserMetrics | null>(null);

  useEffect(() => {
    loadToken();
  }, []);

  useEffect(() => {
    if (isOpen && token) {
      loadData();
    }
  }, [isOpen, token]);

  const loadToken = async () => {
    chrome.storage.sync.get(['githubToken'], (result) => {
      if (result.githubToken) {
        setToken(result.githubToken);
      }
    });
  };

  const loadData = async () => {
    if (!token) {
      setError('Please configure your GitHub token in Settings');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const api = new GitHubAPI(token);
      const url = window.location.pathname.match(/^\/([^\/]+)\/([^\/]+)\/pull\/(\d+)/);

      if (!url) {
        setError('Not on a PR page');
        return;
      }

      const [, owner, repo, prNumberStr] = url;
      const prNumber = parseInt(prNumberStr);

      // Load PR data
      const [files, allPRs, currentPR] = await Promise.all([
        api.getPRFiles(owner, repo, prNumber),
        api.getRepoPullRequests(owner, repo, 'all'),
        api.getPullRequest(owner, repo, prNumber),
      ]);

      // Calculate suggestions
      const suggestionEngine = new ReviewerSuggestionEngine(api);
      const reviewerSuggestions = await suggestionEngine.suggestReviewers(
        owner,
        repo,
        prNumber,
        files,
        allPRs
      );
      setSuggestions(reviewerSuggestions);

      // Calculate metrics
      const metricsCalc = new MetricsCalculator(api);
      const teamMetricsData = await metricsCalc.calculateTeamMetrics(owner, repo, allPRs);
      setTeamMetrics(teamMetricsData);

      // Get current user from GitHub
      const currentUser = currentPR.user.login;
      const userMetricsData = await metricsCalc.calculateUserMetrics(
        owner,
        repo,
        currentUser,
        allPRs
      );
      setUserMetrics(userMetricsData);

    } catch (err: any) {
      setError(err.message || 'Failed to load data');
      console.error('Error loading data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleTokenSave = (newToken: string) => {
    setToken(newToken);
    chrome.storage.sync.set({ githubToken: newToken }, () => {
      loadData();
    });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 z-40"
          />

          {/* Sidebar */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="sidebar-container w-96"
          >
            {/* Header */}
            <div className="sticky top-0 bg-github-bg border-b border-github-border p-4 z-10">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-github-accent">PR Review Accelerator</h2>
                <button
                  onClick={onClose}
                  className="text-github-muted hover:text-github-text transition-colors"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Tabs */}
              <div className="flex gap-2">
                <button
                  onClick={() => setActiveTab('suggestions')}
                  className={`px-4 py-2 rounded-md transition-colors ${
                    activeTab === 'suggestions'
                      ? 'bg-github-accent text-white'
                      : 'bg-gray-800 text-github-muted hover:text-github-text'
                  }`}
                >
                  Reviewers
                </button>
                <button
                  onClick={() => setActiveTab('metrics')}
                  className={`px-4 py-2 rounded-md transition-colors ${
                    activeTab === 'metrics'
                      ? 'bg-github-accent text-white'
                      : 'bg-gray-800 text-github-muted hover:text-github-text'
                  }`}
                >
                  Metrics
                </button>
                <button
                  onClick={() => setActiveTab('settings')}
                  className={`px-4 py-2 rounded-md transition-colors ${
                    activeTab === 'settings'
                      ? 'bg-github-accent text-white'
                      : 'bg-gray-800 text-github-muted hover:text-github-text'
                  }`}
                >
                  Settings
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="p-4">
              {loading && (
                <div className="flex items-center justify-center py-12">
                  <div className="loading-spinner w-12 h-12"></div>
                </div>
              )}

              {error && (
                <div className="bg-red-900/20 border border-red-500 rounded-lg p-4 mb-4">
                  <p className="text-red-400">{error}</p>
                </div>
              )}

              {!loading && !error && (
                <>
                  {activeTab === 'suggestions' && (
                    <ReviewerSuggestions suggestions={suggestions} />
                  )}
                  {activeTab === 'metrics' && (
                    <MetricsDashboard
                      teamMetrics={teamMetrics}
                      userMetrics={userMetrics}
                    />
                  )}
                  {activeTab === 'settings' && (
                    <Settings token={token} onTokenSave={handleTokenSave} />
                  )}
                </>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
