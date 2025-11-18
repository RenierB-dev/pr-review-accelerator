import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import '@/styles/index.css';

const Popup: React.FC = () => {
  const [token, setToken] = useState('');
  const [isConfigured, setIsConfigured] = useState(false);

  useEffect(() => {
    chrome.storage.sync.get(['githubToken'], (result) => {
      if (result.githubToken) {
        setIsConfigured(true);
      }
    });
  }, []);

  return (
    <div className="p-4 min-w-[300px]">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
        </div>
        <div>
          <h1 className="text-lg font-bold">PR Review Accelerator</h1>
          <p className="text-xs text-github-muted">Smart reviewer suggestions</p>
        </div>
      </div>

      {isConfigured ? (
        <div className="space-y-3">
          <div className="bg-green-900/20 border border-green-500 rounded-lg p-3">
            <div className="flex items-center gap-2 text-green-400">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span className="text-sm font-medium">Extension configured!</span>
            </div>
          </div>

          <div className="text-sm text-github-muted">
            <p className="mb-2">Navigate to any GitHub PR page to see:</p>
            <ul className="space-y-1 list-disc list-inside ml-2">
              <li>Smart reviewer suggestions</li>
              <li>Team metrics dashboard</li>
              <li>Review time analytics</li>
            </ul>
          </div>

          <button
            onClick={() => {
              chrome.tabs.create({ url: 'https://github.com' });
            }}
            className="w-full bg-github-accent text-white px-4 py-2 rounded-md hover:bg-blue-600 transition-colors text-sm"
          >
            Go to GitHub
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="bg-yellow-900/20 border border-yellow-500 rounded-lg p-3">
            <div className="flex items-center gap-2 text-yellow-400 mb-2">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <span className="text-sm font-medium">Setup required</span>
            </div>
            <p className="text-sm text-github-muted">
              Configure your GitHub token to get started.
            </p>
          </div>

          <div className="text-sm text-github-muted">
            <p className="mb-2">To use this extension:</p>
            <ol className="space-y-1 list-decimal list-inside ml-2">
              <li>Visit any GitHub PR page</li>
              <li>Click the floating button</li>
              <li>Go to Settings tab</li>
              <li>Add your GitHub token</li>
            </ol>
          </div>

          <button
            onClick={() => {
              chrome.tabs.create({ url: 'https://github.com' });
            }}
            className="w-full bg-github-accent text-white px-4 py-2 rounded-md hover:bg-blue-600 transition-colors text-sm"
          >
            Open GitHub
          </button>
        </div>
      )}

      <div className="mt-4 pt-4 border-t border-github-border">
        <p className="text-xs text-github-muted text-center">
          Version 1.0.0
        </p>
      </div>
    </div>
  );
};

const root = ReactDOM.createRoot(document.getElementById('root')!);
root.render(<Popup />);
