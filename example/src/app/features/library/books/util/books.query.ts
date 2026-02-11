import { Book, BookFilters } from '../data-access';

/**
 * Filter books by search query
 */
export function filterBySearch(books: Book[], search: string): Book[] {
  if (!search?.trim()) return books;
  
  const searchLower = search.toLowerCase().trim();
  return books.filter((book) => 
    book.name?.toLowerCase().includes(searchLower) ||
    book.author?.toLowerCase().includes(searchLower)
  );
}

/**
 * Apply all filters to books
 */
export function applyFilters(books: Book[], filters: BookFilters): Book[] {
  let result = [...books];
  
  if (filters.search) {
    result = filterBySearch(result, filters.search);
  }
  
  if (filters.fromYear) {
    result = result.filter(b => (b.publishedYear ?? 0) >= filters.fromYear!);
  }
  
  if (filters.toYear) {
    result = result.filter(b => (b.publishedYear ?? 9999) <= filters.toYear!);
  }
  
  return result;
}

/**
 * Sort books by name
 */
export function sortByName(books: Book[], direction: 'asc' | 'desc' = 'asc'): Book[] {
  return [...books].sort((a, b) => {
    const comparison = (a.name || '').localeCompare(b.name || '');
    return direction === 'asc' ? comparison : -comparison;
  });
}

/**
 * Find book by ID
 */
export function findById(books: Book[], id: string | null): Book | null {
  if (!id) return null;
  return books.find(b => b.id === id) ?? null;
}
