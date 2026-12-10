/** Shapes used by comment-api (TypeScript) and the web app. */
export interface Comment {
  id: number;
  pollId: number;
  author: string;
  text: string;
  createdAt: string;
}

export interface CreateCommentRequest {
  pollId: number;
  author: string;
  text: string;
}
