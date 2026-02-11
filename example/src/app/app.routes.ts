import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'books',
  },
  // Auto-registered by ng-arch-kit:feature schematic
  {
    path: 'books',
    loadChildren: () =>
      import('./features/library/books/feature')
        .then(m => m.BOOKS_ROUTES)
  },
];
