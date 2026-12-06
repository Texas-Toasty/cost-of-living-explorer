/**
 * filter-panel.ts
 * Navbar dropdown that lets the user choose which expense categories appear
 * in charts on every page. Changes apply immediately (no Apply button), and
 * a Reset button re-selects every category.
 */
import { Component, ElementRef, HostListener, computed, inject, signal } from '@angular/core';
import { CategoryId } from '../../models/cost-models';
import { CostDataService } from '../../services/cost-data.service';
import { SelectionService } from '../../services/selection.service';

@Component({
  selector: 'app-filter-panel',
  imports: [],
  templateUrl: './filter-panel.html',
  styleUrl: './filter-panel.css',
})
export class FilterPanel {
  protected readonly data = inject(CostDataService);
  protected readonly selection = inject(SelectionService);
  private readonly elementRef = inject(ElementRef);

  /** Whether the dropdown panel is currently visible. */
  protected readonly isOpen = signal(false);

  /** True when every category is checked (the Reset button is disabled then). */
  protected readonly allSelected = computed(
    () => this.selection.selectedCategoryIds().length === this.data.categories().length,
  );

  /** Opens the panel if it is closed, closes it if it is open. */
  protected toggleOpen(): void {
    this.isOpen.update((open) => !open);
  }

  /** Whether the given category is currently checked. */
  protected isSelected(id: CategoryId): boolean {
    return this.selection.selectedCategoryIds().includes(id);
  }

  /** Closes the panel when the user clicks anywhere outside of it. */
  @HostListener('document:click', ['$event'])
  protected onDocumentClick(event: MouseEvent): void {
    if (!this.elementRef.nativeElement.contains(event.target)) {
      this.isOpen.set(false);
    }
  }

  /** Closes the panel when the Escape key is pressed. */
  @HostListener('document:keydown.escape')
  protected onEscape(): void {
    this.isOpen.set(false);
  }
}
