import React, { useState } from 'react';
import { motion } from 'framer-motion';

interface SettingsProps {
  token: string;
  onTokenSave: (token: string) => void;
}

export const Settings: React.FC<SettingsProps> = ({ token, onTokenSave }) => {
  const [localToken, setLocalToken] = useState(token);
  const [showToken, setShowToken] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    onTokenSave(localToken);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-4"
      >
        <h3 className="text-lg font-semibold mb-4">Settings</h3>

        {/* GitHub Token */}
        <div className="card">
          <label className="block text-sm font-medium mb-2">
            GitHub Personal Access Token
          </label>
          <p className="text-sm text-github-muted mb-3">
            Required for accessing GitHub API. Create a token with <code className="bg-gray-900 px-1 py-0.5 rounded">repo</code> scope.
          </p>

          <div className="relative">
            <input
              type={showToken ? 'text' : 'password'}
              value={localToken}
              onChange={(e) => setLocalToken(e.target.value)}
              placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
              className="w-full bg-gray-900 border border-github-border rounded-md px-3 py-2 pr-20 text-github-text focus:outline-none focus:border-github-accent"
            />
            <button
              onClick={() => setShowToken(!showToken)}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-github-muted hover:text-github-text"
            >
              {showToken ? (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              )}
            </button>
          </div>

          <button
            onClick={handleSave}
            disabled={!localToken}
            className={`mt-3 w-full px-4 py-2 rounded-md transition-colors ${
              saved
                ? 'bg-green-600 text-white'
                : 'bg-github-accent text-white hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed'
            }`}
          >
            {saved ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                Saved!
              </span>
            ) : (
              'Save Token'
            )}
          </button>
        </div>

        {/* Instructions */}
        <div className="card">
          <h4 className="font-semibold mb-2">How to create a token:</h4>
          <ol className="text-sm text-github-muted space-y-2 list-decimal list-inside">
            <li>
              Go to{' '}
              <a
                href="https://github.com/settings/tokens/new"
                target="_blank"
                rel="noopener noreferrer"
                className="text-github-accent hover:underline"
              >
                GitHub Settings → Developer settings → Personal access tokens
              </a>
            </li>
            <li>Click "Generate new token (classic)"</li>
            <li>Give it a descriptive name like "PR Review Accelerator"</li>
            <li>
              Select scopes: <code className="bg-gray-900 px-1 py-0.5 rounded">repo</code> (full control of private repositories)
            </li>
            <li>Click "Generate token" and copy it</li>
            <li>Paste it above and click "Save Token"</li>
          </ol>
        </div>

        {/* About */}
        <div className="card">
          <h4 className="font-semibold mb-2">About</h4>
          <p className="text-sm text-github-muted">
            PR Review Accelerator v1.0.0
          </p>
          <p className="text-sm text-github-muted mt-2">
            Accelerates GitHub PR reviews with smart reviewer suggestions and team metrics.
          </p>
        </div>
      </motion.div>
    </div>
  );
};
