/**
* cost-data-service.ts
 */
import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Category, CategoryId, City, CostDataset, DataSource } from '../models/cost-models';

@Injectable({ providedIn: 'root' })
export class CostDataService {
  private readonly http = inject(HttpClient);

  /** Raw dataset; null until the JSON file has loaded. */
  private readonly dataset = signal<CostDataset | null>(null);

  /** Set to a message if the JSON file fails to load. */
  readonly loadError = signal<string | null>(null);

  // ---- Read-only views of the data for components ----
  readonly isLoaded = computed(() => this.dataset() !== null);
  readonly meta = computed(() => this.dataset()?.meta ?? null);
  readonly categories = computed<Category[]>(() => this.dataset()?.categories ?? []);
  readonly cities = computed<City[]>(() => this.dataset()?.cities ?? []);
  readonly sources = computed<DataSource[]>(() => this.dataset()?.sources ?? []);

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

  constructor() {
    this.loadData();
  }

  /** Fetches the JSON file from the public/data folder. */
  private loadData(): void {
    this.http.get<CostDataset>('data/cost-data.json').subscribe({
      next: (data) => this.dataset.set(data),
      error: () => this.loadError.set('Could not load cost data. Please refresh the page.')
    });
  }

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