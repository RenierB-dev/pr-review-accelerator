import React from 'react';
import { motion } from 'framer-motion';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TeamMetrics, UserMetrics } from '@/types';

interface MetricsDashboardProps {
  teamMetrics: TeamMetrics | null;
  userMetrics: UserMetrics | null;
}

export const MetricsDashboard: React.FC<MetricsDashboardProps> = ({ teamMetrics, userMetrics }) => {
  if (!teamMetrics && !userMetrics) {
    return (
      <div className="text-center py-12 text-github-muted">
        <svg className="w-16 h-16 mx-auto mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
        <p>No metrics available</p>
      </div>
    );
  }

  const trendData = userMetrics?.responseTrend.map((time, idx) => ({
    review: `#${idx + 1}`,
    hours: Math.round(time * 10) / 10,
  })) || [];

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold mb-4">Team Metrics</h3>

      {/* Team Stats */}
      {teamMetrics && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <div className="grid grid-cols-2 gap-4">
            <div className="metric-card">
              <div className="text-github-muted text-sm mb-1">Avg Review Time</div>
              <div className="text-2xl font-bold text-github-accent">
                {teamMetrics.avgReviewTime > 0
                  ? `${Math.round(teamMetrics.avgReviewTime)}h`
                  : 'N/A'}
              </div>
            </div>

            <div className="metric-card">
              <div className="text-github-muted text-sm mb-1">Pending PRs</div>
              <div className="text-2xl font-bold text-yellow-400">
                {teamMetrics.pendingPRCount}
              </div>
            </div>
          </div>

          {/* Top Reviewers */}
          {teamMetrics.topReviewers.length > 0 && (
            <div className="metric-card">
              <h4 className="font-semibold mb-3">Top Reviewers This Week</h4>
              <div className="space-y-2">
                {teamMetrics.topReviewers.map((reviewer, idx) => (
                  <div key={reviewer.user.login} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-github-muted text-sm">#{idx + 1}</span>
                      <a
                        href={`https://github.com/${reviewer.user.login}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-github-accent hover:underline"
                      >
                        @{reviewer.user.login}
                      </a>
                    </div>
                    <span className="text-github-muted text-sm">
                      {reviewer.reviewCount} reviews
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      )}

      {/* User Stats */}
      {userMetrics && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="space-y-4"
        >
          <h3 className="text-lg font-semibold mt-6 mb-4">Your Metrics</h3>

          <div className="grid grid-cols-2 gap-4">
            <div className="metric-card">
              <div className="text-github-muted text-sm mb-1">Your Avg Time</div>
              <div className="text-2xl font-bold text-green-400">
                {userMetrics.reviewSpeed > 0
                  ? `${Math.round(userMetrics.reviewSpeed)}h`
                  : 'N/A'}
              </div>
            </div>

            <div className="metric-card">
              <div className="text-github-muted text-sm mb-1">Pending Reviews</div>
              <div className="text-2xl font-bold text-orange-400">
                {userMetrics.pendingReviews}
              </div>
            </div>
          </div>

          {/* Response Trend Chart */}
          {trendData.length > 0 && (
            <div className="metric-card">
              <h4 className="font-semibold mb-3">Response Time Trend</h4>
              <ResponsiveContainer width="100%" height={150}>
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#30363d" />
                  <XAxis
                    dataKey="review"
                    stroke="#8b949e"
                    style={{ fontSize: '12px' }}
                  />
                  <YAxis
                    stroke="#8b949e"
                    style={{ fontSize: '12px' }}
                    label={{ value: 'Hours', angle: -90, position: 'insideLeft', style: { fill: '#8b949e' } }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0d1117',
                      border: '1px solid #30363d',
                      borderRadius: '6px',
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="hours"
                    stroke="#58a6ff"
                    strokeWidth={2}
                    dot={{ fill: '#58a6ff' }}
                  />
                </LineChart>
              </ResponsiveContainer>
              <div className="text-xs text-github-muted mt-2 text-center">
                Last {trendData.length} reviews
              </div>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
};
