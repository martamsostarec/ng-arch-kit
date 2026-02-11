import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-books-filters',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './books-filters.component.html',
  styleUrl: './books-filters.component.scss'
})
export class BooksFiltersComponent {
  readonly activeFilters = input<Record<string, unknown>>({});
  readonly filtersChange = output<Record<string, unknown>>();

  searchValue = '';

  hasActiveFilters(): boolean {
    return Object.keys(this.activeFilters()).length > 0;
  }

  onSearchChange(value: string): void {
    this.searchValue = value;
    const filters = { ...this.activeFilters() };
    
    if (value) {
      filters['search'] = value;
    } else {
      delete filters['search'];
    }
    
    this.filtersChange.emit(filters);
  }

  onClearSearch(): void {
    this.searchValue = '';
    const filters = { ...this.activeFilters() };
    delete filters['search'];
    this.filtersChange.emit(filters);
  }

  onClearAll(): void {
    this.searchValue = '';
    this.filtersChange.emit({});
  }
}
