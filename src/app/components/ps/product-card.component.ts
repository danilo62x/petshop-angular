import { ChangeDetectionStrategy, Component, Input, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import type { Product } from '../../data/types';
import { productImage } from '../../data/mock';
import { formatCurrency } from '../../lib/format';
import { CartService } from '../../core/services/cart.service';
import { UiService } from '../../core/services/ui.service';
import { IconComponent } from '../ui/icon-base.component';
import { SpeciesIconComponent } from './species-icon.component';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [RouterLink, TranslocoModule, IconComponent, SpeciesIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a
      *transloco="let t"
      [routerLink]="['/produto', product.slug]"
      class="surface-card group flex flex-col overflow-hidden rounded-2xl border transition hover:shadow-theme-md"
    >
      <div class="relative aspect-square overflow-hidden bg-gray-100 dark:bg-gray-800">
        <img
          [src]="image"
          [alt]="product.name"
          loading="lazy"
          class="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <div class="absolute left-3 top-3 flex flex-col gap-1.5">
          @if (pct > 0) {
            <span class="rounded-full bg-error-500 px-2.5 py-1 text-xs font-semibold text-white">-{{ pct }}%</span>
          }
          @if (product.isNew) {
            <span class="rounded-full bg-success-500 px-2.5 py-1 text-xs font-semibold text-white">{{ t('common.new') }}</span>
          }
          @if (product.bestseller && !product.isNew) {
            <span class="rounded-full bg-brand-500 px-2.5 py-1 text-xs font-semibold text-white">{{ t('common.bestseller') }}</span>
          }
        </div>
        <span class="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-brand-500 shadow-theme-sm backdrop-blur dark:bg-gray-dark/90">
          @if (product.species === 'all') {
            <app-icon name="paw" [size]="16" />
          } @else {
            <app-species-icon [species]="product.species" [size]="16" />
          }
        </span>
        @if (outOfStock) {
          <div class="absolute inset-0 flex items-center justify-center bg-white/60 dark:bg-gray-900/60">
            <span class="rounded-full bg-gray-900/80 px-3 py-1 text-xs font-semibold text-white">{{ t('stock.out') }}</span>
          </div>
        } @else {
          <button
            type="button"
            (click)="quickAdd($event)"
            class="absolute inset-x-3 bottom-3 flex h-10 translate-y-2 items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-medium text-white opacity-0 shadow-theme-md transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100"
          >
            <app-icon name="cart" [size]="16" /> {{ t('product.addToCart') }}
          </button>
        }
      </div>
      <div class="flex flex-1 flex-col p-4">
        <p class="text-xs font-medium uppercase tracking-wide text-muted">{{ product.brand }}</p>
        <h3 class="mt-1 line-clamp-2 text-sm font-semibold text-heading group-hover:text-brand-600">{{ product.name }}</h3>
        <div class="mt-3 flex items-end gap-2">
          <span class="text-lg font-bold text-heading">{{ price() }}</span>
          @if (hasDiscount) {
            <span class="text-sm text-muted line-through">{{ priceOld() }}</span>
          }
        </div>
      </div>
    </a>
  `,
})
export class ProductCardComponent {
  private cart = inject(CartService);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);
  private lang = signal(this.transloco.getActiveLang());

  @Input({ required: true }) product!: Product;

  constructor() {
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }

  get image() {
    return productImage(this.product.photoSeed, 600);
  }
  get outOfStock() {
    return this.product.stock === 0;
  }
  get hasDiscount() {
    return this.product.priceOld != null && this.product.priceOld > this.product.price;
  }
  get pct() {
    return this.hasDiscount ? Math.round((1 - this.product.price / this.product.priceOld!) * 100) : 0;
  }
  price() {
    this.lang();
    return formatCurrency(this.product.price, this.transloco.getActiveLang());
  }
  priceOld() {
    this.lang();
    return formatCurrency(this.product.priceOld!, this.transloco.getActiveLang());
  }

  quickAdd(e: Event) {
    e.preventDefault();
    if (this.outOfStock) return;
    this.cart.addItem(this.product, 1);
    this.ui.notifySuccess(this.transloco.translate('product.added'));
  }
}
