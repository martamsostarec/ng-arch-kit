import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, delay, of } from 'rxjs';
import { Book, CreateBookDto } from './books.models';

@Injectable({ providedIn: 'root' })
export class BooksApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/books';

  private mockData: Book[] = [
    { 
      id: '1', 
      name: 'The Great Gatsby', 
      description: 'Jazz Age decadence and the American Dream',
      author: 'F. Scott Fitzgerald',
      publishedYear: 1925,
      createdAt: new Date(), 
      updatedAt: new Date() 
    },
    { 
      id: '2', 
      name: 'To Kill a Mockingbird', 
      description: 'Racial injustice in the American South',
      author: 'Harper Lee',
      publishedYear: 1960,
      createdAt: new Date(), 
      updatedAt: new Date() 
    },
    { 
      id: '3', 
      name: '1984', 
      description: 'Dystopian surveillance state',
      author: 'George Orwell',
      publishedYear: 1949,
      createdAt: new Date(), 
      updatedAt: new Date() 
    },
  ];
  private mockIdCounter = 4;

  getAll(): Observable<Book[]> {
    return of([...this.mockData]).pipe(delay(500));
  }

  getById(id: string): Observable<Book | null> {
    const item = this.mockData.find(e => e.id === id);
    return of(item ?? null).pipe(delay(300));
  }

  create(dto: CreateBookDto): Observable<Book> {
    const newEntity: Book = {
      ...dto,
      id: String(this.mockIdCounter++),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.mockData.push(newEntity);
    return of(newEntity).pipe(delay(300));
  }

  update(entity: Book): Observable<Book> {
    const index = this.mockData.findIndex(e => e.id === entity.id);
    if (index !== -1) {
      const updated = { ...entity, updatedAt: new Date() };
      this.mockData[index] = updated;
      return of(updated).pipe(delay(300));
    }
    return of(entity).pipe(delay(300));
  }

  delete(id: string): Observable<void> {
    this.mockData = this.mockData.filter(e => e.id !== id);
    return of(undefined).pipe(delay(300));
  }
}
