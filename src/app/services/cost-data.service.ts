/**
 * cost-data.service.ts
 */
import { Injectable, computed, signal } from '@angular/core';
import costDataJson from '../data/cost-data.json';
import { Category, CategoryId, City, CostDataset, DataSource } from '../models/cost-models';

@Injectable({ providedIn: 'root' })
export class CostDataService {
  /**
   * The full dataset. The JSON import is typed loosely by TypeScript, so we
   * cast it to our own CostDataset type to get proper type-checking elsewhere.
   */
  private readonly dataset = signal<CostDataset>(costDataJson as unknown as CostDataset);

  // ---- Read-only views of the data for components ----
  readonly meta = computed(() => this.dataset().meta);
  readonly categories = computed<Category[]>(() => this.dataset().categories);
  readonly cities = computed<City[]>(() => this.dataset().cities);
  readonly sources = computed<DataSource[]>(() => this.dataset().sources);

  /** Average cost per category across all cities (used as the "Avg." bars). */
  readonly averageCosts = computed<Record<CategoryId, number>>(() => {
    const cities = this.cities();
    const averages = {} as Record<CategoryId, number>;
    for (const category of this.categories()) {
      const sum = cities.reduce((total, city) => total + city.costs[category.id], 0);
      averages[category.id] = cities.length ? Math.round(sum / cities.length) : 0;
    }
    return averages;
  });

  /** Finds a city by its id, or undefined if it doesn't exist. */
  getCity(id: string): City | undefined {
    return this.cities().find((city) => city.id === id);
  }

  /** Sums the costs of the given categories (or all categories if none given). */
  getTotal(city: City, categoryIds?: CategoryId[]): number {
    const ids = categoryIds ?? this.categories().map((category) => category.id);
    return ids.reduce((total, id) => total + city.costs[id], 0);
  }
}
