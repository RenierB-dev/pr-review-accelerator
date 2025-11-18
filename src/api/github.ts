import { PullRequest, FileChange, Review, GitHubUser, BlameInfo } from '@/types';

export class GitHubAPI {
  private token: string;
  private baseURL = 'https://api.github.com';
  private rateLimitRemaining = 5000;
  private rateLimitReset = 0;

  constructor(token: string) {
    this.token = token;
  }

  private async request<T>(endpoint: string): Promise<T> {
    // Check rate limit
    if (this.rateLimitRemaining <= 10 && Date.now() < this.rateLimitReset) {
      throw new Error('GitHub API rate limit exceeded');
    }

    const response = await fetch(`${this.baseURL}${endpoint}`, {
      headers: {
        'Authorization': `token ${this.token}`,
        'Accept': 'application/vnd.github.v3+json',
      },
    });

    // Update rate limit info
    const remaining = response.headers.get('X-RateLimit-Remaining');
    const reset = response.headers.get('X-RateLimit-Reset');

    if (remaining) this.rateLimitRemaining = parseInt(remaining);
    if (reset) this.rateLimitReset = parseInt(reset) * 1000;

    if (!response.ok) {
      throw new Error(`GitHub API error: ${response.status} ${response.statusText}`);
    }

    return response.json();
  }

  async getPullRequest(owner: string, repo: string, prNumber: number): Promise<PullRequest> {
    return this.request<PullRequest>(`/repos/${owner}/${repo}/pulls/${prNumber}`);
  }

  async getPRFiles(owner: string, repo: string, prNumber: number): Promise<FileChange[]> {
    return this.request<FileChange[]>(`/repos/${owner}/${repo}/pulls/${prNumber}/files`);
  }

  async getPRReviews(owner: string, repo: string, prNumber: number): Promise<Review[]> {
    return this.request<Review[]>(`/repos/${owner}/${repo}/pulls/${prNumber}/reviews`);
  }

  async getRepoCollaborators(owner: string, repo: string): Promise<GitHubUser[]> {
    return this.request<GitHubUser[]>(`/repos/${owner}/${repo}/collaborators`);
  }

  async getRepoPullRequests(owner: string, repo: string, state = 'open'): Promise<PullRequest[]> {
    return this.request<PullRequest[]>(`/repos/${owner}/${repo}/pulls?state=${state}&per_page=100`);
  }

  async getFileBlame(owner: string, repo: string, path: string, ref = 'HEAD'): Promise<any> {
    // GitHub doesn't have a direct blame API, so we'll use commits
    const commits = await this.request<any[]>(
      `/repos/${owner}/${repo}/commits?path=${path}&per_page=100`
    );
    return commits;
  }

  async getUserRecentActivity(owner: string, repo: string, username: string): Promise<any[]> {
    // Get recent events for a user in the repo
    const events = await this.request<any[]>(
      `/repos/${owner}/${repo}/events?per_page=100`
    );
    return events.filter(e => e.actor?.login === username);
  }

  getRateLimitInfo() {
    return {
      remaining: this.rateLimitRemaining,
      reset: new Date(this.rateLimitReset),
    };
  }
}

export function parseGitHubURL(): { owner: string; repo: string; prNumber: number } | null {
  const match = window.location.pathname.match(/^\/([^\/]+)\/([^\/]+)\/pull\/(\d+)/);
  if (!match) return null;

  return {
    owner: match[1],
    repo: match[2],
    prNumber: parseInt(match[3]),
  };
}
