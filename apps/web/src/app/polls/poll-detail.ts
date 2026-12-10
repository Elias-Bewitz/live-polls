import {
  Component,
  DestroyRef,
  OnInit,
  inject,
  input,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import { switchMap, timer } from 'rxjs';
import type { Comment, Poll } from '@org/models';
import { CommentsApi, PollsApi } from './api.service';

const VOTED_KEY = 'live-polls:voted';

@Component({
  selector: 'app-poll-detail',
  imports: [DatePipe],
  template: `
    @if (poll(); as poll) {
      <section class="card">
        <h2>{{ poll.question }}</h2>
        @for (option of poll.options; track option.id) {
          <div class="option">
            <div
              class="bar"
              [style.width.%]="percent(option.votes, poll.totalVotes)"
            ></div>
            <span class="label">{{ option.text }}</span>
            <span class="muted"
              >{{ option.votes }} ·
              {{ percent(option.votes, poll.totalVotes) }}%</span
            >
            @if (!hasVoted()) {
              <button (click)="vote(option.id)">Vote</button>
            }
          </div>
        }
        <p class="muted">
          {{ poll.totalVotes }} votes · results refresh every 3s ·
          <button class="ghost" (click)="deletePoll()">delete poll</button>
        </p>
      </section>

      <section class="card">
        <h3>Comments</h3>
        <form (submit)="addComment($event)" class="row">
          <input
            placeholder="Name"
            [value]="author()"
            (input)="author.set(value($event))"
            maxlength="50"
          />
          <input
            placeholder="Say something…"
            [value]="text()"
            (input)="text.set(value($event))"
            maxlength="500"
          />
          <button type="submit" [disabled]="!author().trim() || !text().trim()">
            Post
          </button>
        </form>
        @for (c of comments(); track c.id) {
          <div class="comment">
            <strong>{{ c.author }}</strong>
            <span class="muted">{{ c.createdAt | date: 'short' }}</span>
            <p>{{ c.text }}</p>
          </div>
        } @empty {
          <p class="muted">No comments yet.</p>
        }
      </section>
    } @else if (error()) {
      <p class="error">{{ error() }}</p>
    } @else {
      <p class="muted">Loading…</p>
    }
    @if (poll() && error()) {
      <p class="error">{{ error() }}</p>
    }
  `,
})
export class PollDetail implements OnInit {
  /** Bound from the :id route param (withComponentInputBinding). */
  id = input.required<string>();

  private polls = inject(PollsApi);
  private commentsApi = inject(CommentsApi);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);

  poll = signal<Poll | null>(null);
  comments = signal<Comment[]>([]);
  hasVoted = signal(false);
  author = signal('');
  text = signal('');
  error = signal('');

  private get pollId() {
    return Number(this.id());
  }

  ngOnInit() {
    this.hasVoted.set(this.votedPolls().includes(this.pollId));

    timer(0, 3000)
      .pipe(
        switchMap(() => this.polls.get(this.pollId)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (poll) => this.poll.set(poll),
        error: (err) =>
          this.error.set(
            err.status === 404 ? 'Poll not found' : 'Could not reach poll-api',
          ),
      });

    this.loadComments();
  }

  value(event: Event) {
    return (event.target as HTMLInputElement).value;
  }

  percent(votes: number, total: number) {
    return total === 0 ? 0 : Math.round((votes / total) * 100);
  }

  vote(optionId: number) {
    this.polls.vote(this.pollId, optionId).subscribe((poll) => {
      this.poll.set(poll);
      localStorage.setItem(
        VOTED_KEY,
        JSON.stringify([...this.votedPolls(), this.pollId]),
      );
      this.hasVoted.set(true);
    });
  }

  deletePoll() {
    if (!confirm('Delete this poll?')) return;
    this.polls.delete(this.pollId).subscribe(() => this.router.navigate(['/']));
  }

  addComment(event: Event) {
    event.preventDefault();
    this.commentsApi
      .create({
        pollId: this.pollId,
        author: this.author().trim(),
        text: this.text().trim(),
      })
      .subscribe({
        next: (c) => {
          this.comments.update((list) => [c, ...list]);
          this.text.set('');
          this.error.set('');
        },
        error: () =>
          this.error.set('Could not post comment (is comment-api running?)'),
      });
  }

  private loadComments() {
    this.commentsApi.list(this.pollId).subscribe({
      next: (list) => this.comments.set(list),
      error: () => this.error.set('Could not reach comment-api'),
    });
  }

  private votedPolls(): number[] {
    try {
      return JSON.parse(localStorage.getItem(VOTED_KEY) ?? '[]');
    } catch {
      return [];
    }
  }
}
