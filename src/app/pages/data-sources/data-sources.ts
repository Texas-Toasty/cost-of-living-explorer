import { Component, inject } from '@angular/core';
import { CostDataService } from '../../services/cost-data.service';
import { CategoryId } from '../../models/cost-models';

@Component({
  selector: 'app-data-sources',
  imports: [],
  templateUrl: './data-sources.html',
  styleUrl: './data-sources.css',
})
export class DataSources {
  protected readonly data = inject(CostDataService);

  /** Turns a category id (e.g. "rent") into its display label (e.g. "Rent"). */
  protected categoryLabel(id: CategoryId): string {
    return this.data.categories().find((category) => category.id === id)?.label ?? id;
  }
}
