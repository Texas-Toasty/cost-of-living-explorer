/**
 * Avoid putting any numbers in this file, since they may change over time.
 */

/** Unique id for each expense category (matches ids in cost-data.json). */
export type CategoryId =
  | 'rent'
  | 'groceries'
  | 'utilities'
  | 'transportation'
  | 'entertainment'
  | 'education';

/** An expense category shown in charts and filters. */
export interface Category {
  id: CategoryId;
  label: string;        // Display name, e.g. "Rent"
  description: string;  // Short explanation shown in the filter cards
}

/** One city and its estimated monthly cost (USD) for every category. */
export interface City {
  id: string;           // URL-friendly id, e.g. "west-fargo"
  name: string;         // Display name, e.g. "West Fargo"
  state: string;        // Two-letter state code, e.g. "ND"
  costs: Record<CategoryId, number>;
}

/** A source the data came from (shown on the Data Sources page). */
export interface DataSource {
  id: string;
  name: string;
  url: string;
  categories: CategoryId[];  // Which categories this source informed
  description: string;
}

/** Information about the dataset as a whole. */
export interface DatasetMeta {
  isPlaceholder: boolean;  // true => UI shows a "sample data" banner
  lastUpdated: string;
  note: string;
}

/** The complete structure of cost-data.json. */
export interface CostDataset {
  meta: DatasetMeta;
  categories: Category[];
  cities: City[];
  sources: DataSource[];
}