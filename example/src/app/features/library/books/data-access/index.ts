/**
 * Data-Access Layer Public API
 */
export { BooksStore } from './+state/books.store';
export { BooksFacade } from './+state/books.facade';
export type { Book, BookId, BookFilters, CreateBookDto, UpdateBookDto } from './books.models';
export { isBook } from './books.models';
export { BooksApiService } from './books.api';
