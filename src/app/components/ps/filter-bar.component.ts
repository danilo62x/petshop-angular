import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoModule } from '@jsverse/transloco';
import type { ProductCategory, Species } from '../../data/types';
import { IconComponent } from '../ui/icon-base.component';

const CATEGORIES: (ProductCategory | 'all')[] = [
  'all',
  'racao',
  'petiscos',
  'higiene',
  'brinquedos',
  'acessorios',
  'medicamentos',
];

const SPECIES_LIST: (Species | 'all')[] = ['all', 'dog', 'cat', 'other'];

/** Catalog filter bar: search + category chips + species + sort. */
@Component({
  selector: 'app-filter-bar',
  standalone: true,
  imports: [FormsModule, TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-4" *transloco="let t">
      <div class="flex flex-col gap-3 sm:flex-row">
        <div class="relative flex-1">
          <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted">
            <app-icon name="search" [size]="18" />
          </span>
          <input
            [ngModel]="search"
            (ngModelChange)="onSearch.emit($event)"
            [placeholder]="t('shop.searchPlaceholder')"
            class="focus-ring h-11 w-full rounded-lg border border-themed pl-10 pr-3 text-sm text-body surface-card placeholder:text-muted"
          />
        </div>
        <select
          [ngModel]="species"
          (ngModelChange)="onSpecies.emit($event)"
          class="focus-ring h-11 rounded-lg border border-themed px-3 text-sm text-body surface-card"
        >
          @for (s of speciesList; track s) {
            <option [value]="s">{{ s === 'all' ? t('shop.allSpecies') : t('species.' + s) }}</option>
          }
        </select>
        <select
          [ngModel]="sort"
          (ngModelChange)="onSort.emit($event)"
          class="focus-ring h-11 rounded-lg border border-themed px-3 text-sm text-body surface-card"
        >
          <option value="relevance">{{ t('shop.sort.relevance') }}</option>
          <option value="price-asc">{{ t('shop.sort.priceAsc') }}</option>
          <option value="price-desc">{{ t('shop.sort.priceDesc') }}</option>
          <option value="name">{{ t('shop.sort.name') }}</option>
        </select>
      </div>

      <div class="flex flex-wrap gap-2">
        @for (c of categories; track c) {
          <button
            type="button"
            (click)="onCategory.emit(c)"
            [class]="
              'rounded-full border px-4 py-1.5 text-sm font-medium transition ' +
              (category === c
                ? 'border-brand-500 bg-brand-500 text-white'
                : 'border-themed text-body hover:border-brand-300')
            "
          >
            {{ c === 'all' ? t('common.all') : t('categories.' + c) }}
          </button>
        }
      </div>
    </div>
  `,
})
export class FilterBarComponent {
  @Input() search = '';
  @Input() category: ProductCategory | 'all' = 'all';
  @Input() species: Species | 'all' = 'all';
  @Input() sort = 'relevance';

  @Output() onSearch = new EventEmitter<string>();
  @Output() onCategory = new EventEmitter<ProductCategory | 'all'>();
  @Output() onSpecies = new EventEmitter<Species | 'all'>();
  @Output() onSort = new EventEmitter<string>();

  categories = CATEGORIES;
  speciesList = SPECIES_LIST;
}
