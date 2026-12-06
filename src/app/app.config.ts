import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideCharts, withDefaultRegisterables } from 'ng2-charts';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    // Registers Chart.js chart types for ng2-charts.
    // Setup based on the ng2-charts documentation: https://valor-software.com/ng2-charts/
    provideCharts(withDefaultRegisterables()),
  ],
};
