import { Component, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { FilterPanel } from './components/filter-panel/filter-panel';
import { inject } from '@angular/core';
import { CostDataService } from './services/cost-data.service';

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterLinkActive, RouterOutlet, FilterPanel],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly title = signal('cost-of-living-explorer');
  protected readonly costData = inject(CostDataService);

  /** Navigation links shown in the navbar. */
  protected readonly navLinks = [
    { path: '/overview', label: 'Overview' },
    { path: '/categories', label: 'Categories' },
    { path: '/compare', label: 'Compare' },
    { path: '/sources', label: 'Data Sources' },
  ];
}
