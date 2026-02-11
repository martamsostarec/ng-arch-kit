import { Injectable, computed, inject } from '@angular/core';
import { BooksStore } from './books.store';
import { Book, BookFilters } from '../books.models';

@Injectable({ providedIn: 'root' })
export class BooksFacade {
  private readonly store = inject(BooksStore);

  // View model
  readonly vm = computed(() => ({
    books: this.store.entities(),
    filteredBooks: this.store.filteredBooks(),
    selectedBook: this.store.selectedBook(),
    loading: this.store.loading(),
    error: this.store.error(),
    hasEntities: this.store.hasEntities(),
    stats: this.store.stats(),
  }));

  // Direct state access
  readonly entities = this.store.entities;
  readonly filteredBooks = this.store.filteredBooks;
  readonly selectedBook = this.store.selectedBook;
  readonly selectedId = this.store.selectedId;
  readonly loading = this.store.loading;
  readonly error = this.store.error;
  readonly filters = this.store.filters;
  readonly stats = this.store.stats;

  // Intent-based methods
  load(): void {
    this.store.load();
  }

  select(id: string | null): void {
    this.store.select(id);
  }

  clearSelection(): void {
    this.store.clearSelection();
  }

  setFilters(filters: Record<string, unknown>): void {
    this.store.setFilters(filters as BookFilters);
  }

  clearFilters(): void {
    this.store.clearFilters();
  }

  save(book: Book): void {
    if (book.id) {
      this.store.update(book);
    } else {
      this.store.create(book);
    }
  }

  create(book: Book): void {
    this.store.create(book);
  }

  update(book: Book): void {
    this.store.update(book);
  }

  delete(id: string): void {
    this.store.delete(id);
  }

  reset(): void {
    this.store.reset();
  }
}
