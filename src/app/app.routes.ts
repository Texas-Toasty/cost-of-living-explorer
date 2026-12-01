import { Routes } from '@angular/router';

export const routes: Routes = [
  // The root URL redirects to the Overview page
  { path: '', redirectTo: 'overview', pathMatch: 'full' },

  {
    path: 'overview',
    title: 'Overview',
    loadComponent: () => import('./pages/overview/overview').then((m) => m.Overview)
  },
  {
    path: 'categories',
    title: 'Category Explorer',
    loadComponent: () =>
      import('./pages/category-explorer/category-explorer').then((m) => m.CategoryExplorer)
  },
  {
    path: 'compare',
    title: 'Compare Cities',
    loadComponent: () => import('./pages/compare/compare').then((m) => m.Compare)
  },
  {
    path: 'filters',
    title: 'Filters',
    loadComponent: () => import('./pages/filters/filters').then((m) => m.Filters)
  },
  {
    path: 'sources',
    title: 'Data Sources',
    loadComponent: () =>
      import('./pages/data-sources/data-sources').then((m) => m.DataSources)
  },

  // Any unknown URL falls back to the Overview page
  { path: '**', redirectTo: 'overview' }
];
