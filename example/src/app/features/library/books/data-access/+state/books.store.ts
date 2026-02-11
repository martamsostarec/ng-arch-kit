import { computed, inject } from '@angular/core';
import {
  patchState,
  signalStore,
  withComputed,
  withHooks,
  withMethods,
  withState,
} from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { tapResponse } from '@ngrx/operators';
import { pipe, Subject, switchMap, takeUntil, tap } from 'rxjs';

import { BooksApiService } from '../books.api';
import { Book, BookFilters } from '../books.models';

export interface BooksState {
  entities: Book[];
  selectedId: string | null;
  loading: boolean;
  error: string | null;
  filters: BookFilters;
}

const initialState: BooksState = {
  entities: [],
  selectedId: null,
  loading: false,
  error: null,
  filters: {},
};

export const BooksStore = signalStore(
  { providedIn: 'root' },
  
  withState(initialState),

  withComputed((store) => ({
    selectedBook: computed(() => {
      const id = store.selectedId();
      return store.entities().find((e) => e.id === id) ?? null;
    }),

    filteredBooks: computed(() => {
      const entities = store.entities();
      const filters = store.filters();
      
      if (Object.keys(filters).length === 0) {
        return entities;
      }
      
      return entities.filter((entity) => {
        if (filters.search) {
          const searchLower = filters.search.toLowerCase();
          const nameMatch = entity.name?.toLowerCase().includes(searchLower);
          const authorMatch = entity.author?.toLowerCase().includes(searchLower);
          if (!nameMatch && !authorMatch) return false;
        }
        return true;
      });
    }),

    totalCount: computed(() => store.entities().length),
    hasEntities: computed(() => store.entities().length > 0),

    stats: computed(() => ({
      total: store.entities().length,
      hasSelection: store.selectedId() !== null,
    })),
  })),

  withMethods((store, api = inject(BooksApiService)) => {
    const cancelLoad$ = new Subject<void>();

    return {
      select(id: string | null): void {
        patchState(store, { selectedId: id });
      },

      clearSelection(): void {
        patchState(store, { selectedId: null });
      },

      setFilters(filters: BookFilters): void {
        patchState(store, { filters });
      },

      clearFilters(): void {
        patchState(store, { filters: {} });
      },

      reset(): void {
        cancelLoad$.next();
        patchState(store, initialState);
      },

      load: rxMethod<void>(
        pipe(
          tap(() => {
            cancelLoad$.next();
            patchState(store, { loading: true, error: null });
          }),
          switchMap(() =>
            api.getAll().pipe(
              takeUntil(cancelLoad$),
              tapResponse({
                next: (entities: Book[]) => {
                  patchState(store, { entities, loading: false });
                },
                error: (error: Error) => {
                  patchState(store, {
                    error: error.message || 'Failed to load books',
                    loading: false,
                  });
                },
              })
            )
          )
        )
      ),

      create: rxMethod<Book>(
        pipe(
          tap(() => patchState(store, { loading: true, error: null })),
          switchMap((entity) =>
            api.create(entity).pipe(
              tapResponse({
                next: (created: Book) => {
                  patchState(store, {
                    entities: [...store.entities(), created],
                    loading: false,
                  });
                },
                error: (error: Error) => {
                  patchState(store, {
                    error: error.message || 'Failed to create book',
                    loading: false,
                  });
                },
              })
            )
          )
        )
      ),

      update: rxMethod<Book>(
        pipe(
          tap(() => patchState(store, { loading: true, error: null })),
          switchMap((entity) =>
            api.update(entity).pipe(
              tapResponse({
                next: (updated: Book) => {
                  patchState(store, {
                    entities: store.entities().map((e) =>
                      e.id === updated.id ? updated : e
                    ),
                    loading: false,
                  });
                },
                error: (error: Error) => {
                  patchState(store, {
                    error: error.message || 'Failed to update book',
                    loading: false,
                  });
                },
              })
            )
          )
        )
      ),

      delete: rxMethod<string>(
        pipe(
          tap(() => patchState(store, { loading: true, error: null })),
          switchMap((id) =>
            api.delete(id).pipe(
              tapResponse({
                next: () => {
                  patchState(store, {
                    entities: store.entities().filter((e) => e.id !== id),
                    selectedId: store.selectedId() === id ? null : store.selectedId(),
                    loading: false,
                  });
                },
                error: (error: Error) => {
                  patchState(store, {
                    error: error.message || 'Failed to delete book',
                    loading: false,
                  });
                },
              })
            )
          )
        )
      ),
    };
  }),

  withHooks({
    onInit() {
      // Auto-load on init if needed
    },
  })
);
