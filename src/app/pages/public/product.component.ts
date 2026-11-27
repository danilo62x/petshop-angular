import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { setLiteralTitle, usePageTitle } from '../../core/page-title';
import { ShopService } from '../../core/services/shop.service';
import { CartService } from '../../core/services/cart.service';
import { UiService } from '../../core/services/ui.service';
import { productImage } from '../../data/mock';
import { relatedProducts } from '../../data/query';
import { formatCurrency } from '../../lib/format';
import { BreadcrumbComponent } from '../../components/ui/breadcrumb.component';
import { IconComponent } from '../../components/ui/icon-base.component';
import { QuantityStepperComponent } from '../../components/ui/quantity-stepper.component';
import { EmptyStateComponent } from '../../components/ui/empty-state.component';
import { ProductCardComponent } from '../../components/ps/product-card.component';
import { StockBadgeComponent } from '../../components/ps/stock-badge.component';
import { SpeciesIconComponent } from '../../components/ps/species-icon.component';

@Component({
  selector: 'app-product-page',
  standalone: true,
  imports: [
    RouterLink,
    TranslocoModule,
    BreadcrumbComponent,
    IconComponent,
    QuantityStepperComponent,
    EmptyStateComponent,
    ProductCardComponent,
    StockBadgeComponent,
    SpeciesIconComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      @if (!product()) {
        <div class="mx-auto max-w-3xl px-4 py-16">
          <app-empty-state icon="package" [title]="t('product.notFound')">
            <a routerLink="/loja" class="text-sm font-medium text-brand-600">{{ t('product.backToShop') }}</a>
          </app-empty-state>
        </div>
      } @else {
        <div class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <app-breadcrumb [items]="crumbs()" />

          <div class="mt-6 grid gap-10 lg:grid-cols-2">
            <div class="overflow-hidden rounded-3xl bg-gray-100 dark:bg-gray-800">
              <img [src]="image()" [alt]="product()!.name" class="aspect-square w-full object-cover" />
            </div>

            <div>
              <div class="flex items-center gap-2">
                <span class="text-xs font-medium uppercase tracking-wide text-muted">{{ product()!.brand }}</span>
                <span class="flex items-center gap-1 rounded-full bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
                  @if (product()!.species === 'all') {
                    <app-icon name="paw" [size]="12" />
                  } @else {
                    <app-species-icon [species]="$any(product()!.species)" [size]="12" />
                  }
                  {{ product()!.species === 'all' ? t('species.all') : t('species.' + product()!.species) }}
                </span>
              </div>
              <h1 class="mt-2 text-2xl font-bold text-heading sm:text-3xl">{{ product()!.name }}</h1>
              <div class="mt-3 flex items-center gap-2 text-warning-500">
                @for (i of [0,1,2,3,4]; track i) {
                  <app-icon name="star" [size]="16" [class]="i < round(product()!.rating) ? 'text-warning-500' : 'text-gray-300 dark:text-gray-600'" />
                }
                <span class="text-sm text-muted">{{ product()!.rating.toFixed(1) }}</span>
              </div>

              <div class="mt-5 flex items-end gap-3">
                <span class="text-3xl font-bold text-heading">{{ price() }}</span>
                @if (hasDiscount()) {
                  <span class="text-lg text-muted line-through">{{ priceOld() }}</span>
                }
              </div>

              <div class="mt-3"><app-stock-badge [product]="product()!" /></div>

              <p class="mt-5 text-body">{{ product()!.description }}</p>

              <div class="mt-8 flex flex-wrap items-center gap-4">
                <app-quantity-stepper [value]="qty()" [min]="1" [max]="maxQty()" (changed)="qty.set($event)" />
                <button
                  type="button"
                  (click)="handleAdd()"
                  [disabled]="outOfStock()"
                  class="flex h-12 flex-1 items-center justify-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-50 sm:flex-none"
                >
                  <app-icon name="cart" [size]="18" /> {{ outOfStock() ? t('stock.out') : t('product.addToCart') }}
                </button>
                <a routerLink="/carrinho" class="flex h-12 items-center justify-center rounded-lg border border-themed px-6 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">
                  {{ t('product.goToCart') }}
                </a>
              </div>

              <div class="mt-8 grid gap-3 border-t border-themed pt-6 sm:grid-cols-3">
                <div class="flex items-center gap-2 text-sm text-muted"><app-icon name="package" [size]="18" class="text-brand-500" /> {{ t('product.benefitDelivery') }}</div>
                <div class="flex items-center gap-2 text-sm text-muted"><app-icon name="shield-check" [size]="18" class="text-brand-500" /> {{ t('product.benefitOriginal') }}</div>
                <div class="flex items-center gap-2 text-sm text-muted"><app-icon name="refresh-cw" [size]="18" class="text-brand-500" /> {{ t('product.benefitReturn') }}</div>
              </div>
            </div>
          </div>

          @if (related().length > 0) {
            <section class="mt-16">
              <h2 class="mb-6 text-xl font-bold text-heading">{{ t('product.related') }}</h2>
              <div class="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
                @for (p of related(); track p.id) {
                  <app-product-card [product]="p" />
                }
              </div>
            </section>
          }
        </div>
      }
    </ng-container>
  `,
})
export class ProductPageComponent {
  private shop = inject(ShopService);
  private cart = inject(CartService);
  private ui = inject(UiService);
  private route = inject(ActivatedRoute);
  private transloco = inject(TranslocoService);
  private lang = signal(this.transloco.getActiveLang());

  private slug = signal('');
  readonly qty = signal(1);

  readonly product = computed(() => this.shop.products().find((p) => p.slug === this.slug()));
  readonly image = computed(() => {
    const p = this.product();
    return p ? productImage(p.photoSeed, 800) : '';
  });
  readonly outOfStock = computed(() => this.product()?.stock === 0);
  readonly hasDiscount = computed(() => {
    const p = this.product();
    return !!p && p.priceOld != null && p.priceOld > p.price;
  });
  readonly maxQty = computed(() => Math.max(1, this.product()?.stock ?? 1));
  readonly related = computed(() => {
    const p = this.product();
    return p ? relatedProducts(this.shop.products(), p, 4) : [];
  });
  readonly crumbs = computed(() => {
    this.lang();
    const tr = (k: string) => this.transloco.translate(k);
    return [
      { label: tr('nav.home'), href: '/', icon: 'home' },
      { label: tr('nav.shop'), href: '/loja' },
      { label: this.product()?.name ?? '' },
    ];
  });

  round = Math.round;

  constructor() {
    usePageTitle();
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
    this.route.paramMap.subscribe((p) => {
      this.slug.set(p.get('slug') ?? '');
      const prod = this.product();
      if (prod) setLiteralTitle(prod.name);
    });
  }

  price() {
    this.lang();
    return formatCurrency(this.product()!.price, this.transloco.getActiveLang());
  }
  priceOld() {
    this.lang();
    return formatCurrency(this.product()!.priceOld!, this.transloco.getActiveLang());
  }

  handleAdd() {
    const p = this.product();
    if (!p || this.outOfStock()) return;
    this.cart.addItem(p, this.qty());
    this.ui.notifySuccess(this.transloco.translate('product.added'));
  }
}
