import { GitHubAPI } from '@/api/github';
import { ReviewerSuggestion, PullRequest, FileChange, GitHubUser, Review } from '@/types';

export class ReviewerSuggestionEngine {
  private api: GitHubAPI;

  constructor(api: GitHubAPI) {
    this.api = api;
  }

  async suggestReviewers(
    owner: string,
    repo: string,
    prNumber: number,
    files: FileChange[],
    allPRs: PullRequest[]
  ): Promise<ReviewerSuggestion[]> {
    const collaborators = await this.api.getRepoCollaborators(owner, repo);
    const currentPR = await this.api.getPullRequest(owner, repo, prNumber);

    // Filter out PR author and already assigned reviewers
    const existingReviewers = new Set([
      currentPR.user.login,
      ...currentPR.requested_reviewers.map(r => r.login),
      ...currentPR.assignees.map(a => a.login),
    ]);

    const candidates = collaborators.filter(
      c => !existingReviewers.has(c.login)
    );

    // Calculate suggestions for each candidate
    const suggestions = await Promise.all(
      candidates.map(user => this.calculateSuggestion(user, owner, repo, files, allPRs))
    );

    // Sort by score (highest first)
    return suggestions
      .filter(s => s.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);
  }

  private async calculateSuggestion(
    user: GitHubUser,
    owner: string,
    repo: string,
    files: FileChange[],
    allPRs: PullRequest[]
  ): Promise<ReviewerSuggestion> {
    const reasons: string[] = [];
    let score = 0;

    // 1. Calculate file expertise
    const filesEdited = await this.countFilesEditedByUser(owner, repo, user.login, files);
    if (filesEdited > 0) {
      score += filesEdited * 10;
      reasons.push(`Edited ${filesEdited} of these files recently`);
    }

    // 2. Calculate workload
    const workload = this.calculateWorkload(user, allPRs);
    const workloadScore = Math.max(0, 50 - workload * 5);
    score += workloadScore;

    if (workload === 0) {
      reasons.push('No pending reviews');
    } else if (workload <= 2) {
      reasons.push(`Light workload (${workload} PRs)`);
    } else {
      reasons.push(`Current workload: ${workload} PRs`);
    }

    // 3. Calculate review speed
    const avgReviewTime = await this.calculateAvgReviewTime(user, owner, repo);
    if (avgReviewTime > 0 && avgReviewTime < 24) {
      score += 30;
      reasons.push(`Fast reviewer (~${Math.round(avgReviewTime)}hr avg)`);
    }

    // 4. Recent activity bonus
    const recentActivity = await this.api.getUserRecentActivity(owner, repo, user.login);
    if (recentActivity.length > 0) {
      score += 20;
      reasons.push('Recently active in repo');
    }

    return {
      user,
      score,
      reasons,
      filesEdited,
      workload,
      avgReviewTime,
    };
  }

  private async countFilesEditedByUser(
    owner: string,
    repo: string,
    username: string,
    files: FileChange[]
  ): Promise<number> {
    let count = 0;

    for (const file of files.slice(0, 10)) { // Limit to avoid rate limits
      try {
        const commits = await this.api.getFileBlame(owner, repo, file.filename);
        const userCommits = commits.filter((c: any) =>
          c.author?.login === username || c.commit?.author?.name?.includes(username)
        );
        if (userCommits.length > 0) {
          count++;
        }
      } catch (error) {
        // Skip file if blame fails
        console.warn(`Could not get blame for ${file.filename}:`, error);
      }
    }

    return count;
  }

  private calculateWorkload(user: GitHubUser, allPRs: PullRequest[]): number {
    return allPRs.filter(pr =>
      pr.state === 'open' &&
      pr.requested_reviewers.some(r => r.login === user.login)
    ).length;
  }

  private async calculateAvgReviewTime(
    user: GitHubUser,
    owner: string,
    repo: string
  ): Promise<number> {
    try {
      // Get closed PRs to analyze review times
      const closedPRs = await this.api.getRepoPullRequests(owner, repo, 'closed');
      const recentPRs = closedPRs.slice(0, 20);

      const reviewTimes: number[] = [];

      for (const pr of recentPRs) {
        try {
          const reviews = await this.api.getPRReviews(owner, repo, pr.number);
          const userReviews = reviews.filter(r => r.user.login === user.login);

          if (userReviews.length > 0) {
            const prCreated = new Date(pr.created_at).getTime();
            const firstReview = new Date(userReviews[0].submitted_at).getTime();
            const timeToReview = (firstReview - prCreated) / (1000 * 60 * 60); // hours

            if (timeToReview > 0 && timeToReview < 168) { // Less than a week
              reviewTimes.push(timeToReview);
            }
          }
        } catch (error) {
          continue;
        }
      }

      if (reviewTimes.length === 0) return -1;

      return reviewTimes.reduce((a, b) => a + b, 0) / reviewTimes.length;
    } catch (error) {
      return -1;
    }
  }
}
