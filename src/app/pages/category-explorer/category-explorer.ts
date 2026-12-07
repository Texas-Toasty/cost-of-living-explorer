import { Component, computed, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartData } from 'chart.js';
import { CategoryId, City } from '../../models/cost-models';
import { CostDataService } from '../../services/cost-data.service';
import { SelectionService } from '../../services/selection.service';

/** A city paired with its cost data for the category explorer. */
interface CityAmount {
  city: City;
  amount: number;
}

@Component({
  selector: 'app-category-explorer',
  imports: [BaseChartDirective, CurrencyPipe, RouterLink],
  templateUrl: './category-explorer.html',
  styleUrl: './category-explorer.css',
})
export class CategoryExplorer {
  protected readonly data = inject(CostDataService);
  protected readonly selection = inject(SelectionService);

  /** Whether amounts are shown per month or per year. */
  protected readonly period = signal<'monthly' | 'yearly'>('monthly');

  /** True when the "All" button is selected (combines all active categories). */
  protected readonly showAll = signal(false);

  /** Multiplies the monthly figures when the yearly view is on. */
  private readonly multiplier = computed(() => (this.period() === 'yearly' ? 12 : 1));

  /** Every city with its cost for the explored category, cheapest first. */
  protected readonly rankedCities = computed<CityAmount[]>(() => {
    const category = this.selection.exploreCategory();
    if (!category) {
      return [];
    }
    // "All" combines every active category; otherwise use just the chosen one
    const ids = this.showAll() ? this.selection.selectedCategoryIds() : [category.id];

    return this.data
      .cities()
      .map((city) => ({ city, amount: this.data.getTotal(city, ids) * this.multiplier() }))
      .sort((a, b) => a.amount - b.amount);
  });

  /** Name shown in the chart title and tooltip. */
  protected readonly viewLabel = computed(() =>
    this.showAll() ? 'All Categories' : (this.selection.exploreCategory()?.label ?? ''),
  );

  /** Short explanation shown under the chart title. */
  protected readonly viewDescription = computed(() =>
    this.showAll()
      ? 'Combined monthly cost of all selected categories.'
      : (this.selection.exploreCategory()?.description ?? ''),
  );

  /** Cheapest city for this category. */
  protected readonly cheapest = computed<CityAmount | undefined>(() => this.rankedCities()[0]);

  /** Most expensive city for this category. */
  protected readonly priciest = computed<CityAmount | undefined>(() => this.rankedCities().at(-1));

  /** Average cost across all cities, rounded to the nearest dollar. */
  protected readonly average = computed(() => {
    const ranked = this.rankedCities();
    const sum = ranked.reduce((total, entry) => total + entry.amount, 0);
    return ranked.length ? Math.round(sum / ranked.length) : 0;
  });

  /** Where the selected city ranks, counting from the most expensive (1 = priciest). */
  protected readonly selectedRank = computed(() => {
    const ranked = this.rankedCities();
    const index = ranked.findIndex((entry) => entry.city.id === this.selection.selectedCityId());
    return index === -1 ? null : ranked.length - index;
  });

  /** Data sources that informed the explored category. */
  protected readonly categorySources = computed(() => {
    const category = this.selection.exploreCategory();
    if (this.showAll()) {
      return this.data.sources();
    }
    return category
      ? this.data.sources().filter((source) => source.categories.includes(category.id))
      : [];
  });

  /** Chart data: the selected city is blue, all other cities are gray. */
  protected readonly chartData = computed<ChartData<'bar'>>(() => {
    const ranked = this.rankedCities();
    const selectedId = this.selection.selectedCityId();

    return {
      labels: ranked.map((entry) => entry.city.name),
      datasets: [
        {
          label: this.viewLabel(),
          data: ranked.map((entry) => entry.amount),
          backgroundColor: ranked.map((entry) =>
            entry.city.id === selectedId ? '#405747' : '#d3ae83',
          ),
          borderRadius: 6,
          borderSkipped: false,
        },
      ],
    };
  });

  /** Chart appearance. A computed value so the axis title follows the period toggle. */
  protected readonly chartOptions = computed<ChartConfiguration<'bar'>['options']>(() => ({
    indexAxis: 'y', // horizontal bars
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#304638',
        titleColor: '#fffdf8',
        bodyColor: '#fffdf8',
        padding: 12,
        cornerRadius: 8,
        callbacks: {
          label: (context) => `$${context.parsed.x}`,
        },
      },
    },
    scales: {
      y: { grid: { display: false }, ticks: { color: '#687367' } },
      x: {
        beginAtZero: true,
        title: {
          display: true,
          color: '#687367',
          text: this.period() === 'yearly' ? 'Dollars per year' : 'Dollars per month',
        },
        grid: { color: '#e8e2d7' },
        ticks: { color: '#7b8077', callback: (value) => `$${value}` },
      },
    },
  }));

  /** Called when the user clicks a category button. */
  protected chooseCategory(id: CategoryId): void {
    this.showAll.set(false);
    this.selection.exploreCategoryId.set(id);
  }

  /** Called when the user clicks the 'All' button. */
  protected toggleShowAll(): void {
    this.showAll.set(true);
  }

  /** Called when the user flips the monthly/yearly toggle. */
  protected setPeriod(period: 'monthly' | 'yearly'): void {
    this.period.set(period);
  }
}
