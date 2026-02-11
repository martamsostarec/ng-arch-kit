import { Routes } from '@angular/router';
import { BooksPageComponent } from './books-page.container';

export const BOOKS_ROUTES: Routes = [
  {
    path: '',
    component: BooksPageComponent,
  },
  {
    path: ':id',
    loadComponent: () =>
      import('./books-detail.container')
        .then(m => m.BookDetailComponent),
  },
];
