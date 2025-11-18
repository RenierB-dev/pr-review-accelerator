export interface GitHubUser {
  login: string;
  id: number;
  avatar_url: string;
  html_url: string;
}

export interface PullRequest {
  number: number;
  title: string;
  state: string;
  created_at: string;
  updated_at: string;
  user: GitHubUser;
  requested_reviewers: GitHubUser[];
  assignees: GitHubUser[];
}

export interface FileChange {
  filename: string;
  status: string;
  additions: number;
  deletions: number;
  changes: number;
  patch?: string;
}

export interface BlameInfo {
  filename: string;
  authors: {
    login: string;
    lineCount: number;
    percentage: number;
  }[];
}

export interface ReviewerSuggestion {
  user: GitHubUser;
  score: number;
  reasons: string[];
  filesEdited: number;
  workload: number;
  avgReviewTime: number; // in hours
}

export interface TeamMetrics {
  avgReviewTime: number;
  pendingPRCount: number;
  topReviewers: {
    user: GitHubUser;
    reviewCount: number;
  }[];
}

export interface UserMetrics {
  reviewSpeed: number;
  pendingReviews: number;
  responseTrend: number[];
}

export interface Review {
  id: number;
  user: GitHubUser;
  body: string;
  state: string;
  submitted_at: string;
}

export interface PRReviewData {
  pr: PullRequest;
  files: FileChange[];
  reviews: Review[];
  blameData?: BlameInfo[];
}

export interface Settings {
  githubToken: string;
  enableAutoSuggest: boolean;
  showMetrics: boolean;
  refreshInterval: number;
}
