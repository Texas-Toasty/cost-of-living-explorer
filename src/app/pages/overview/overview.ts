import { Component, computed, inject } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartData } from 'chart.js';
import { CostDataService } from '../../services/cost-data.service';
import { SelectionService } from '../../services/selection.service';

@Component({
  selector: 'app-overview',
  imports: [BaseChartDirective, CurrencyPipe, RouterLink],
  templateUrl: './overview.html',
  styleUrl: './overview.css',
})
export class Overview {
  protected readonly data = inject(CostDataService);
  protected readonly selection = inject(SelectionService);

  /** Total monthly cost of the selected city, counting only active categories. */
  protected readonly cityTotal = computed(() => {
    const city = this.selection.selectedCity();
    return city ? this.data.getTotal(city, this.selection.selectedCategoryIds()) : 0;
  });

  /** Total monthly cost of the all-city average, counting only active categories. */
  protected readonly averageTotal = computed(() => {
    const averages = this.data.averageCosts();
    return this.selection
      .activeCategories()
      .reduce((total, category) => total + averages[category.id], 0);
  });

  /** Selected city minus the average (positive means more expensive). */
  protected readonly difference = computed(() => this.cityTotal() - this.averageTotal());

  /** Size of the difference without a minus sign, for display. */
  protected readonly absDifference = computed(() => Math.abs(this.difference()));

  /** Data for the grouped bar chart: selected city vs. average of all cities. */
  protected readonly chartData = computed<ChartData<'bar'>>(() => {
    const city = this.selection.selectedCity();
    const categories = this.selection.activeCategories();
    const averages = this.data.averageCosts();

    return {
      labels: categories.map((category) => category.label),
      datasets: [
        {
          label: city ? `${city.name}, ${city.state}` : 'Selected city',
          data: categories.map((category) => city?.costs[category.id] ?? 0),
          backgroundColor: '#405747',
          borderColor: '#405747',
          borderRadius: 6,
          borderSkipped: false,
        },
        {
          label: 'Average of all cities',
          data: categories.map((category) => averages[category.id]),
          backgroundColor: '#d3ae83',
          borderColor: '#d3ae83',
          borderRadius: 6,
          borderSkipped: false,
        },
      ],
    };
  });

  /** Chart appearance: dollar-formatted axis and tooltips. */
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

  /** For when the user picks a city from the dropdown. */
  protected onCityChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.selection.selectedCityId.set(select.value);
  }
}
