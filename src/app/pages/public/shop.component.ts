import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslocoModule } from '@jsverse/transloco';
import { usePageTitle } from '../../core/page-title';
import { ShopService } from '../../core/services/shop.service';
import { filterProducts, paginate, pageCount } from '../../data/query';
import type { ProductCategory, Species } from '../../data/types';
import { ProductCardComponent } from '../../components/ps/product-card.component';
import { FilterBarComponent } from '../../components/ps/filter-bar.component';
import { EmptyStateComponent } from '../../components/ui/empty-state.component';
import { PaginationComponent } from '../../components/ui/pagination.component';

const PAGE_SIZE = 12;

@Component({
  selector: 'app-shop-page',
  standalone: true,
  imports: [TranslocoModule, ProductCardComponent, FilterBarComponent, EmptyStateComponent, PaginationComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8" *transloco="let t">
      <div class="mb-8">
        <h1 class="text-2xl font-bold text-heading sm:text-3xl">{{ t('shop.title') }}</h1>
        <p class="mt-2 text-muted">{{ t('shop.subtitle') }}</p>
      </div>

      <app-filter-bar
        [search]="search()"
        [category]="category()"
        [species]="species()"
        [sort]="sort()"
        (onSearch)="search.set($event); page.set(1)"
        (onCategory)="changeCategory($event)"
        (onSpecies)="species.set($event); page.set(1)"
        (onSort)="sort.set($event)"
      />

      <p class="mt-6 text-sm text-muted">{{ t('shop.resultsCount', { count: filtered().length }) }}</p>

      @if (pageItems().length === 0) {
        <app-empty-state icon="package" [title]="t('shop.emptyTitle')" [description]="t('shop.emptyDesc')" />
      } @else {
        <div class="mt-4 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
          @for (p of pageItems(); track p.id) {
            <app-product-card [product]="p" />
          }
        </div>
        @if (pages() > 1) {
          <div class="mt-10">
            <app-pagination
              [page]="current()"
              [pageCount]="pages()"
              [total]="filtered().length"
              [pageSize]="pageSize"
              (changed)="page.set($event)"
            />
          </div>
        }
      }
    </div>
  `,
})
export class ShopPageComponent {
  private shop = inject(ShopService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  readonly pageSize = PAGE_SIZE;
  readonly search = signal('');
  readonly category = signal<ProductCategory | 'all'>('all');
  readonly species = signal<Species | 'all'>('all');
  readonly sort = signal('relevance');
  readonly page = signal(1);

  readonly filtered = computed(() =>
    filterProducts(this.shop.products(), {
      search: this.search(),
      category: this.category(),
      species: this.species(),
      sort: this.sort() as never,
    })
  );
  readonly pages = computed(() => pageCount(this.filtered().length, PAGE_SIZE));
  readonly current = computed(() => Math.min(this.page(), this.pages()));
  readonly pageItems = computed(() => paginate(this.filtered(), this.current(), PAGE_SIZE));

  constructor() {
    usePageTitle('shop.title');
    const cat = this.route.snapshot.queryParamMap.get('categoria') as ProductCategory | null;
    if (cat) this.category.set(cat);
    this.route.queryParamMap.subscribe((params) => {
      const c = params.get('categoria') as ProductCategory | null;
      if (c) this.category.set(c);
    });
  }

  changeCategory(c: ProductCategory | 'all') {
    this.category.set(c);
    this.page.set(1);
    this.router.navigate([], { queryParams: c === 'all' ? {} : { categoria: c } });
  }
}
