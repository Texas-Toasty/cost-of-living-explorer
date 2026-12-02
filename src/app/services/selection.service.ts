/**
 * selection.service.ts
 * Holds the user's current choices (selected city, comparison city, and
 * category filters) so every page shows consistent information.
 * Pages read these signals and call the methods below to change them.
 */
import { Injectable, computed, inject, signal } from '@angular/core';
import { Category, CategoryId, City } from '../models/cost-models';
import { CostDataService } from './cost-data.service';

@Injectable({ providedIn: 'root' })
export class SelectionService {
  private readonly data = inject(CostDataService);

  /** Id of the city shown on the Overview page. */
  readonly selectedCityId = signal<string>('fargo');

  /** Id of the second city used on the Compare page. */
  readonly compareCityId = signal<string>('moorhead');

    /** Id of the category shown on the Category Explorer page. */
  readonly exploreCategoryId = signal<CategoryId>('rent');

  /** Categories currently included in charts (all selected by default). */
  readonly selectedCategoryIds = signal<CategoryId[]>(
    this.data.categories().map((category) => category.id)
  );

  // ---- Derived values ----

  /** The full City object for the selected city. */
  readonly selectedCity = computed<City | undefined>(() =>
    this.data.getCity(this.selectedCityId())
  );

  /** The full City object for the comparison city. */
  readonly compareCity = computed<City | undefined>(() =>
    this.data.getCity(this.compareCityId())
  );

  /** Category objects that pass the current filters, in their original order. */
  readonly activeCategories = computed<Category[]>(() =>
    this.data.categories().filter((category) =>
      this.selectedCategoryIds().includes(category.id)
    )
  );

  /**
   * The category currently being explored. If the chosen category has been filtered out, 
   * this will fall back to the first active category instead.
   */
  readonly exploreCategory = computed<Category | undefined>(() => {
    const active = this.activeCategories();
    return active.find((category) => category.id === this.exploreCategoryId()) ?? active[0];
  });

  // ---- Actions ----

  /** Adds the category if it is off, removes it if it is on. */
  toggleCategory(id: CategoryId): void {
    this.selectedCategoryIds.update((ids) =>
      ids.includes(id) ? ids.filter((existing) => existing !== id) : [...ids, id]
    );
  }

  /** Re-selects every category (used by the Reset button). */
  resetFilters(): void {
    this.selectedCategoryIds.set(this.data.categories().map((category) => category.id));
  }
}