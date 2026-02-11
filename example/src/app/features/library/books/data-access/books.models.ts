/**
 * Books Feature Models
 */

export type BookId = string;

export interface Book {
  id: BookId;
  name: string;
  description?: string;
  author?: string;
  isbn?: string;
  publishedYear?: number;
  createdAt: Date;
  updatedAt: Date;
}

export type CreateBookDto = Omit<Book, 'id' | 'createdAt' | 'updatedAt'>;
export type UpdateBookDto = Partial<Omit<Book, 'id' | 'createdAt' | 'updatedAt'>>;

export interface BookFilters {
  search?: string;
  author?: string;
  fromYear?: number;
  toYear?: number;
}

export function isBook(value: unknown): value is Book {
  return (
    typeof value === 'object' &&
    value !== null &&
    'id' in value &&
    'name' in value
  );
}
