import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BookFilters } from '../data-access';

@Component({
  selector: 'app-books-filters',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './books-filters.component.html',
  styleUrl: './books-filters.component.scss'
})
export class BooksFiltersComponent {
  readonly activeFilters = input<BookFilters>({});
  readonly filtersChange = output<BookFilters>();

  searchValue = '';

  hasActiveFilters(): boolean {
    const filters = this.activeFilters();
    return Object.keys(filters).some(k => filters[k as keyof BookFilters] !== undefined);
  }

  onSearchChange(value: string): void {
    this.searchValue = value;
    const filters: BookFilters = { ...this.activeFilters() };
    filters.search = value || undefined;
    this.filtersChange.emit(filters);
  }

  onClearSearch(): void {
    this.searchValue = '';
    const filters: BookFilters = { ...this.activeFilters() };
    delete filters.search;
    this.filtersChange.emit(filters);
  }

  onClearAll(): void {
    this.searchValue = '';
    this.filtersChange.emit({});
  }
}
