import { Component, OnInit, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs/operators';
import { BooksFacade, Book } from '../data-access';

@Component({
  selector: 'app-books-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './books-detail.container.html',
  styleUrl: './books-detail.container.scss'
})
export class BookDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  protected readonly facade = inject(BooksFacade);

  private readonly routeId = toSignal(
    this.route.paramMap.pipe(map(params => params.get('id')))
  );

  protected readonly selectedBook = computed((): Book | null => {
    const id = this.routeId();
    if (!id) return null;
    return this.facade.entities().find((e: Book) => e.id === id) ?? null;
  });

  ngOnInit(): void {
    const id = this.routeId();
    if (id) {
      this.facade.select(id);
    }
  }

  onEdit(book: Book): void {
    // TODO: Navigate to edit form or open modal
  }

  onDelete(book: Book): void {
    if (confirm('Are you sure you want to delete this book?')) {
      this.facade.delete(book.id);
    }
  }
}
