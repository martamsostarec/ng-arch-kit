import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Book } from '../data-access';

@Component({
  selector: 'app-books-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './books-list.component.html',
  styleUrl: './books-list.component.scss'
})
export class BooksListComponent {
  readonly books = input.required<Book[]>();
  readonly selectedId = input<string | null>(null);

  readonly itemSelect = output<Book>();
  readonly edit = output<Book>();
  readonly delete = output<Book>();

  onEdit(event: Event, item: Book): void {
    event.stopPropagation();
    this.edit.emit(item);
  }

  onDelete(event: Event, item: Book): void {
    event.stopPropagation();
    this.delete.emit(item);
  }
}
