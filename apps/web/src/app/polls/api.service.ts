import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import type {
  Comment,
  CreateCommentRequest,
  CreatePollRequest,
  Poll,
} from '@org/models';

/**
 * Relative URLs on purpose: the dev server proxies them (proxy.conf.json),
 * nginx proxies them in the container, and an Ingress can route them in k8s:
 *   /api/polls    -> poll-api    (Spring)
 *   /api/comments -> comment-api (Node)
 */
@Injectable({ providedIn: 'root' })
export class PollsApi {
  private http = inject(HttpClient);

  list() {
    return this.http.get<Poll[]>('/api/polls');
  }
  get(id: number) {
    return this.http.get<Poll>(`/api/polls/${id}`);
  }
  create(req: CreatePollRequest) {
    return this.http.post<Poll>('/api/polls', req);
  }
  vote(pollId: number, optionId: number) {
    return this.http.post<Poll>(
      `/api/polls/${pollId}/options/${optionId}/votes`,
      {},
    );
  }
  delete(id: number) {
    return this.http.delete<void>(`/api/polls/${id}`);
  }
}

@Injectable({ providedIn: 'root' })
export class CommentsApi {
  private http = inject(HttpClient);

  list(pollId: number) {
    return this.http.get<Comment[]>('/api/comments', { params: { pollId } });
  }
  create(req: CreateCommentRequest) {
    return this.http.post<Comment>('/api/comments', req);
  }
}
