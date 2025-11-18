import React from 'react';
import { motion } from 'framer-motion';
import { ReviewerSuggestion } from '@/types';

interface ReviewerSuggestionsProps {
  suggestions: ReviewerSuggestion[];
}

export const ReviewerSuggestions: React.FC<ReviewerSuggestionsProps> = ({ suggestions }) => {
  if (suggestions.length === 0) {
    return (
      <div className="text-center py-12 text-github-muted">
        <svg className="w-16 h-16 mx-auto mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
        <p>No reviewer suggestions available</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold mb-4">Suggested Reviewers</h3>

      {suggestions.map((suggestion, index) => (
        <motion.div
          key={suggestion.user.login}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
          className="reviewer-card"
        >
          <div className="flex items-start gap-3">
            <img
              src={suggestion.user.avatar_url || `https://github.com/${suggestion.user.login}.png`}
              alt={suggestion.user.login}
              className="w-12 h-12 rounded-full border-2 border-github-border"
            />

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <a
                  href={`https://github.com/${suggestion.user.login}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-github-accent hover:underline"
                >
                  @{suggestion.user.login}
                </a>
                <div className="flex items-center gap-1">
                  <span className="text-xs text-github-muted">Score:</span>
                  <span className="text-sm font-bold text-green-400">
                    {Math.round(suggestion.score)}
                  </span>
                </div>
              </div>

              <div className="space-y-1">
                {suggestion.reasons.map((reason, idx) => (
                  <div key={idx} className="flex items-start gap-2">
                    <svg className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    <span className="text-sm text-github-muted">{reason}</span>
                  </div>
                ))}
              </div>

              <div className="flex gap-4 mt-3 text-xs text-github-muted">
                {suggestion.filesEdited > 0 && (
                  <div className="flex items-center gap-1">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <span>{suggestion.filesEdited} files</span>
                  </div>
                )}
                {suggestion.workload >= 0 && (
                  <div className="flex items-center gap-1">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                    <span>{suggestion.workload} PRs</span>
                  </div>
                )}
                {suggestion.avgReviewTime > 0 && (
                  <div className="flex items-center gap-1">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>{Math.round(suggestion.avgReviewTime)}h avg</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
};
