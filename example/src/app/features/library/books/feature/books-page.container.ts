import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { BooksFacade, Book, BookFilters } from '../data-access';
import { BooksListComponent, BooksFiltersComponent } from '../ui';

@Component({
  selector: 'app-books-page',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    BooksListComponent,
    BooksFiltersComponent,
  ],
  templateUrl: './books-page.container.html',
  styleUrl: './books-page.container.scss'
})
export class BooksPageComponent implements OnInit {
  protected readonly facade = inject(BooksFacade);

  ngOnInit(): void {
    this.facade.load();
  }

  onSelect(book: Book): void {
    this.facade.select(book.id);
  }

  onFiltersChange(filters: BookFilters): void {
    this.facade.setFilters(filters);
  }

  onCreate(): void {
    // TODO: Navigate to create form or open modal
  }

  onEdit(book: Book): void {
    // TODO: Navigate to edit form or open modal
  }

  onDelete(book: Book): void {
    if (confirm('Are you sure you want to delete this book?')) {
      this.facade.delete(book.id);
    }
  }

  onRetry(): void {
    this.facade.load();
  }
}
