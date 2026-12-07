/**
 * compare.ts
 * Compare page: focuses on the DIFFERENCE between two cities rather than
 * repeating their raw costs. It shows an overall verdict, the category with
 * the biggest gap, and a chart/table of how each category differs.
 * City A is the shared selected city (same as Overview); City B is the
 * shared comparison city.
 */
import { Component, computed, inject } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartData } from 'chart.js';
import { Category } from '../../models/cost-models';
import { CostDataService } from '../../services/cost-data.service';
import { SelectionService } from '../../services/selection.service';

/** One row of the comparison: a category and how the two cities differ in it. */
interface CategoryDifference {
  category: Category;
  costA: number;
  costB: number;
  difference: number; // costB - costA (positive means City B is more expensive)
  percent: number; // difference as a rounded percent of City A's cost
}

@Component({
  selector: 'app-compare',
  imports: [BaseChartDirective, CurrencyPipe],
  templateUrl: './compare.html',
  styleUrl: './compare.css',
})
export class Compare {
  protected readonly data = inject(CostDataService);
  protected readonly selection = inject(SelectionService);

  /** Lets the template use Math.abs() to show sizes without minus signs. */
  protected readonly abs = Math.abs;

  /** True when both dropdowns have the same city (nothing to compare). */
  protected readonly sameCity = computed(
    () => this.selection.selectedCityId() === this.selection.compareCityId(),
  );

  /** Per-category differences, same order as the categories in the data */
  protected readonly differences = computed<CategoryDifference[]>(() => {
    const cityA = this.selection.selectedCity();
    const cityB = this.selection.compareCity();
    if (!cityA || !cityB) {
      return [];
    }

    return this.selection.activeCategories().map((category) => {
      const costA = cityA.costs[category.id];
      const costB = cityB.costs[category.id];
      const difference = costB - costA;
      return {
        category,
        costA,
        costB,
        difference,
        percent: costA ? Math.round((difference / costA) * 100) : 0,
      };
    });
  });

  /** Monthly total for City A across the active categories. */
  protected readonly totalA = computed(() =>
    this.differences().reduce((sum, row) => sum + row.costA, 0),
  );

  /** Monthly total for City B across the active categories. */
  protected readonly totalB = computed(() =>
    this.differences().reduce((sum, row) => sum + row.costB, 0),
  );

  /** Total difference (City B minus City A). */
  protected readonly totalDifference = computed(() => this.totalB() - this.totalA());

  /** The cheaper city overall, or undefined if the totals are equal. */
  protected readonly cheaperCity = computed(() => {
    const difference = this.totalDifference();
    if (difference === 0) {
      return undefined;
    }
    return difference > 0 ? this.selection.selectedCity() : this.selection.compareCity();
  });

  /** How much cheaper the cheaper city is, as a percent of the pricier city's total. */
  protected readonly savingsPercent = computed(() => {
    const pricierTotal = Math.max(this.totalA(), this.totalB());
    return pricierTotal ? Math.round((Math.abs(this.totalDifference()) / pricierTotal) * 100) : 0;
  });

  /** The category where the two cities differ the most. */
  protected readonly biggestGap = computed<CategoryDifference | undefined>(() =>
    this.differences().reduce<CategoryDifference | undefined>(
      (biggest, row) =>
        !biggest || Math.abs(row.difference) > Math.abs(biggest.difference) ? row : biggest,
      undefined,
    ),
  );

  /** Data for the grouped bar chart: City A and City B side by side per category. */
  protected readonly chartData = computed<ChartData<'bar'>>(() => {
    const cityA = this.selection.selectedCity();
    const cityB = this.selection.compareCity();
    const rows = this.differences();

    return {
      labels: rows.map((row) => row.category.label),
      datasets: [
        {
          label: cityA ? `${cityA.name}, ${cityA.state}` : 'City A',
          data: rows.map((row) => row.costA),
          backgroundColor: '#405747',
          borderColor: '#405747',
          borderRadius: 6,
          borderSkipped: false,
        },
        {
          label: cityB ? `${cityB.name}, ${cityB.state}` : 'City B',
          data: rows.map((row) => row.costB),
          backgroundColor: '#c28b59',
          borderColor: '#c28b59',
          borderRadius: 6,
          borderSkipped: false,
        },
      ],
    };
  });

  /** Chart appearance: matches the Overview chart (dollar-formatted axis and tooltips). */
  protected readonly chartOptions: ChartConfiguration<'bar'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: '#687367',
          usePointStyle: true,
          padding: 20,
          font: { family: 'DM Sans', size: 12 },
        },
      },
      tooltip: {
        backgroundColor: '#304638',
        titleColor: '#fffdf8',
        bodyColor: '#fffdf8',
        padding: 12,
        cornerRadius: 8,
        callbacks: {
          label: (context) => `${context.dataset.label}: $${context.parsed.y}`,
        },
      },
    },
    scales: {
      x: { grid: { display: false }, ticks: { color: '#687367' } },
      y: {
        beginAtZero: true,
        title: { display: true, text: 'Dollars per month', color: '#687367' },
        grid: { color: '#e8e2d7' },
        ticks: { color: '#7b8077', callback: (value) => `$${value}` },
      },
    },
  };

  /** Formats a dollar difference with a sign, e.g. "+$50", "-$30", "$0". */
  protected formatDifference(amount: number): string {
    if (amount === 0) {
      return '$0';
    }
    return `${amount > 0 ? '+' : '-'}$${Math.abs(amount)}`;
  }

  /** Bootstrap text color class: red if City B costs more, green if less. */
  protected differenceClass(amount: number): string {
    if (amount > 0) {
      return 'text-danger';
    }
    return amount < 0 ? 'text-success' : 'text-muted';
  }

  /** Called when the user picks City A from its dropdown. */
  protected onCityAChange(event: Event): void {
    this.selection.selectedCityId.set((event.target as HTMLSelectElement).value);
  }

  /** Called when the user picks City B from its dropdown. */
  protected onCityBChange(event: Event): void {
    this.selection.compareCityId.set((event.target as HTMLSelectElement).value);
  }

  /** Swaps City A and City B. */
  protected swapCities(): void {
    const previousA = this.selection.selectedCityId();
    this.selection.selectedCityId.set(this.selection.compareCityId());
    this.selection.compareCityId.set(previousA);
  }
}
