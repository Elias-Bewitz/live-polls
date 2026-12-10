import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import type { Poll } from '@org/models';
import { PollsApi } from './api.service';

@Component({
  selector: 'app-poll-list',
  imports: [RouterLink],
  template: `
    <section class="card">
      <h2>New poll</h2>
      <form (submit)="create($event)">
        <input
          placeholder="Ask a question…"
          [value]="question()"
          (input)="question.set(inputValue($event))"
          maxlength="200"
        />
        @for (option of options(); track $index) {
          <div class="row">
            <input
              [placeholder]="'Option ' + ($index + 1)"
              [value]="option"
              (input)="setOption($index, inputValue($event))"
              maxlength="100"
            />
            @if (options().length > 2) {
              <button
                type="button"
                class="ghost"
                (click)="removeOption($index)"
              >
                ✕
              </button>
            }
          </div>
        }
        <div class="row">
          @if (options().length < 10) {
            <button type="button" class="ghost" (click)="addOption()">
              + option
            </button>
          }
          <button type="submit" [disabled]="!canSubmit()">Create</button>
        </div>
        @if (error()) {
          <p class="error">{{ error() }}</p>
        }
      </form>
    </section>

    <section>
      <h2>Polls</h2>
      @for (poll of polls(); track poll.id) {
        <a class="card poll-link" [routerLink]="['/polls', poll.id]">
          <strong>{{ poll.question }}</strong>
          <span class="muted">{{ poll.totalVotes }} votes</span>
        </a>
      } @empty {
        <p class="muted">No polls yet. Create the first one!</p>
      }
    </section>
  `,
})
export class PollList {
  private api = inject(PollsApi);
  private router = inject(Router);

  polls = signal<Poll[]>([]);
  question = signal('');
  options = signal(['', '']);
  error = signal('');

  constructor() {
    this.api.list().subscribe({
      next: (polls) => this.polls.set(polls),
      error: () => this.error.set('Could not reach poll-api'),
    });
  }

  inputValue(event: Event) {
    return (event.target as HTMLInputElement).value;
  }
  setOption(i: number, value: string) {
    this.options.update((opts) =>
      opts.map((o, idx) => (idx === i ? value : o)),
    );
  }
  addOption() {
    this.options.update((opts) => [...opts, '']);
  }
  removeOption(i: number) {
    this.options.update((opts) => opts.filter((_, idx) => idx !== i));
  }
  canSubmit() {
    return (
      this.question().trim().length > 0 &&
      this.options().filter((o) => o.trim()).length >= 2
    );
  }

  create(event: Event) {
    event.preventDefault();
    const options = this.options()
      .map((o) => o.trim())
      .filter(Boolean);
    this.api.create({ question: this.question().trim(), options }).subscribe({
      next: (poll) => this.router.navigate(['/polls', poll.id]),
      error: () => this.error.set('Failed to create poll'),
    });
  }
}
