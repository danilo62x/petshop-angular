import { ChangeDetectionStrategy, Component, Input, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import type { CartLine } from '../../data/types';
import { productImage } from '../../data/mock';
import { formatCurrency } from '../../lib/format';
import { CartService } from '../../core/services/cart.service';
import { QuantityStepperComponent } from '../ui/quantity-stepper.component';
import { IconComponent } from '../ui/icon-base.component';

@Component({
  selector: 'app-cart-item',
  standalone: true,
  imports: [RouterLink, TranslocoModule, QuantityStepperComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex gap-4 py-4" *transloco="let t">
      <a [routerLink]="['/produto', item.slug]" class="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-gray-100 dark:bg-gray-800">
        <img [src]="image" [alt]="item.name" class="h-full w-full object-cover" />
      </a>
      <div class="flex min-w-0 flex-1 flex-col">
        <div class="flex items-start justify-between gap-2">
          <a [routerLink]="['/produto', item.slug]" class="line-clamp-2 text-sm font-semibold text-heading hover:text-brand-600">{{ item.name }}</a>
          <button
            type="button"
            (click)="cart.removeItem(item.productId)"
            [attr.aria-label]="t('common.delete')"
            class="text-gray-400 transition hover:text-error-500"
          >
            <app-icon name="trash" [size]="16" />
          </button>
        </div>
        <p class="mt-0.5 text-sm text-muted">{{ price() }}</p>
        <div class="mt-auto flex items-center justify-between pt-2">
          <app-quantity-stepper
            [value]="item.qty"
            [min]="1"
            [max]="item.stock"
            size="sm"
            (changed)="cart.setQty(item.productId, $event)"
          />
          <span class="text-sm font-bold text-heading">{{ lineTotal() }}</span>
        </div>
      </div>
    </div>
  `,
})
export class CartItemComponent {
  cart = inject(CartService);
  private transloco = inject(TranslocoService);
  private lang = signal(this.transloco.getActiveLang());

  @Input({ required: true }) item!: CartLine;

  constructor() {
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }

  get image() {
    return productImage(this.item.photoSeed, 160);
  }
  price() {
    this.lang();
    return formatCurrency(this.item.price, this.transloco.getActiveLang());
  }
  lineTotal() {
    this.lang();
    return formatCurrency(this.item.price * this.item.qty, this.transloco.getActiveLang());
  }
}
