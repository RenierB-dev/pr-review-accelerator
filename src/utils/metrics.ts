import { GitHubAPI } from '@/api/github';
import { TeamMetrics, UserMetrics, PullRequest, Review } from '@/types';

export class MetricsCalculator {
  private api: GitHubAPI;

  constructor(api: GitHubAPI) {
    this.api = api;
  }

  async calculateTeamMetrics(
    owner: string,
    repo: string,
    allPRs: PullRequest[]
  ): Promise<TeamMetrics> {
    const reviewTimes: number[] = [];
    const reviewerCounts: { [key: string]: number } = {};

    // Analyze recent closed PRs
    const closedPRs = allPRs.filter(pr => pr.state === 'closed').slice(0, 30);

    for (const pr of closedPRs) {
      try {
        const reviews = await this.api.getPRReviews(owner, repo, pr.number);

        if (reviews.length > 0) {
          // Calculate time to first review
          const prCreated = new Date(pr.created_at).getTime();
          const firstReview = new Date(reviews[0].submitted_at).getTime();
          const timeToReview = (firstReview - prCreated) / (1000 * 60 * 60);

          if (timeToReview > 0 && timeToReview < 168) {
            reviewTimes.push(timeToReview);
          }

          // Count reviews per user
          reviews.forEach(review => {
            const login = review.user.login;
            reviewerCounts[login] = (reviewerCounts[login] || 0) + 1;
          });
        }
      } catch (error) {
        continue;
      }
    }

    // Calculate average review time
    const avgReviewTime = reviewTimes.length > 0
      ? reviewTimes.reduce((a, b) => a + b, 0) / reviewTimes.length
      : 0;

    // Get pending PR count
    const pendingPRCount = allPRs.filter(pr => pr.state === 'open').length;

    // Get top reviewers
    const topReviewers = Object.entries(reviewerCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([login, count]) => ({
        user: { login, id: 0, avatar_url: '', html_url: '' },
        reviewCount: count,
      }));

    return {
      avgReviewTime,
      pendingPRCount,
      topReviewers,
    };
  }

  async calculateUserMetrics(
    owner: string,
    repo: string,
    username: string,
    allPRs: PullRequest[]
  ): Promise<UserMetrics> {
    const reviewTimes: number[] = [];

    // Find PRs where user is a reviewer
    const userPRs = allPRs.filter(pr =>
      pr.requested_reviewers.some(r => r.login === username) ||
      pr.assignees.some(a => a.login === username)
    );

    const pendingReviews = userPRs.filter(pr => pr.state === 'open').length;

    // Calculate review speed from recent PRs
    const closedPRs = allPRs.filter(pr => pr.state === 'closed').slice(0, 20);

    for (const pr of closedPRs) {
      try {
        const reviews = await this.api.getPRReviews(owner, repo, pr.number);
        const userReviews = reviews.filter(r => r.user.login === username);

        if (userReviews.length > 0) {
          const prCreated = new Date(pr.created_at).getTime();
          const firstReview = new Date(userReviews[0].submitted_at).getTime();
          const timeToReview = (firstReview - prCreated) / (1000 * 60 * 60);

          if (timeToReview > 0 && timeToReview < 168) {
            reviewTimes.push(timeToReview);
          }
        }
      } catch (error) {
        continue;
      }
    }

    const reviewSpeed = reviewTimes.length > 0
      ? reviewTimes.reduce((a, b) => a + b, 0) / reviewTimes.length
      : 0;

    // Get response trend (last 5 reviews)
    const responseTrend = reviewTimes.slice(0, 5);

    return {
      reviewSpeed,
      pendingReviews,
      responseTrend,
    };
  }
}
