import { Route } from '@angular/router';

export const appRoutes: Route[] = [
  {
    path: '',
    loadComponent: () => import('./polls/poll-list').then((m) => m.PollList),
  },
  {
    path: 'polls/:id',
    loadComponent: () =>
      import('./polls/poll-detail').then((m) => m.PollDetail),
  },
  { path: '**', redirectTo: '' },
];
