import { Component, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { inject } from '@angular/core';
import { CostDataService } from './services/cost-data.service';

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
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
    { path: '/filters', label: 'Filters' },
    { path: '/sources', label: 'Data Sources' }
  ];
}
