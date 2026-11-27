import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { usePageTitle } from '../../core/page-title';
import { CartService, FREE_SHIPPING } from '../../core/services/cart.service';
import { ShopService } from '../../core/services/shop.service';
import { UiService } from '../../core/services/ui.service';
import { AuthService } from '../../core/services/auth.service';
import { formatCurrency } from '../../lib/format';
import { IconComponent } from '../../components/ui/icon-base.component';
import { EmptyStateComponent } from '../../components/ui/empty-state.component';
import { CartItemComponent } from '../../components/ps/cart-item.component';

@Component({
  selector: 'app-cart-page',
  standalone: true,
  imports: [RouterLink, TranslocoModule, IconComponent, EmptyStateComponent, CartItemComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      @if (confirmed()) {
        <div class="mx-auto max-w-lg px-4 py-16 text-center">
          <span class="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-success-50 text-success-500 dark:bg-success-500/15">
            <app-icon name="check-circle" [size]="32" />
          </span>
          <h1 class="mt-5 text-2xl font-bold text-heading">{{ t('cart.confirmedTitle') }}</h1>
          <p class="mt-2 text-muted">{{ t('cart.confirmedDesc', { code: confirmed()!.code }) }}</p>
          <p class="mt-1 text-lg font-bold text-brand-600 dark:text-brand-400">{{ money(confirmed()!.total) }}</p>
          <div class="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <a routerLink="/loja" class="flex h-11 items-center justify-center rounded-lg bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600">{{ t('cart.continueShopping') }}</a>
            <button type="button" (click)="router.navigate(['/'])" class="flex h-11 items-center justify-center rounded-lg border border-themed px-6 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">{{ t('nav.home') }}</button>
          </div>
        </div>
      } @else if (cart.items().length === 0) {
        <div class="mx-auto max-w-3xl px-4 py-16">
          <app-empty-state icon="cart" [title]="t('cart.emptyTitle')" [description]="t('cart.emptyDesc')">
            <a routerLink="/loja" class="inline-flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600">
              <app-icon name="cart" [size]="16" /> {{ t('cart.startShopping') }}
            </a>
          </app-empty-state>
        </div>
      } @else {
        <div class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <h1 class="mb-8 text-2xl font-bold text-heading sm:text-3xl">{{ t('cart.title') }}</h1>

          <div class="grid gap-8 lg:grid-cols-[1fr_360px]">
            <div class="surface-card rounded-2xl border p-5">
              <div class="divide-y divide-themed">
                @for (item of cart.items(); track item.productId) {
                  <app-cart-item [item]="item" />
                }
              </div>
              <div class="mt-4 flex items-center justify-between border-t border-themed pt-4">
                <a routerLink="/loja" class="flex items-center gap-2 text-sm font-medium text-brand-600 hover:text-brand-700">
                  <app-icon name="arrow-left" [size]="16" /> {{ t('cart.continueShopping') }}
                </a>
                <button type="button" (click)="cart.clear()" class="text-sm font-medium text-error-500 hover:text-error-600">{{ t('cart.clear') }}</button>
              </div>
            </div>

            <aside class="lg:sticky lg:top-24 lg:h-fit">
              <div class="surface-card rounded-2xl border p-6">
                <h2 class="text-lg font-semibold text-heading">{{ t('cart.summary') }}</h2>
                @if (remaining() > 0) {
                  <p class="mt-3 rounded-lg bg-brand-50 px-3 py-2 text-xs text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
                    {{ t('cart.freeShippingHint', { value: money(remaining()) }) }}
                  </p>
                }
                <dl class="mt-4 space-y-3 text-sm">
                  <div class="flex justify-between"><dt class="text-muted">{{ t('cart.subtotal') }}</dt><dd class="font-medium text-body">{{ money(cart.subtotal()) }}</dd></div>
                  <div class="flex justify-between"><dt class="text-muted">{{ t('cart.shipping') }}</dt><dd class="font-medium text-body">{{ cart.shipping() === 0 ? t('cart.free') : money(cart.shipping()) }}</dd></div>
                  <div class="flex justify-between border-t border-themed pt-3 text-base"><dt class="font-semibold text-heading">{{ t('cart.total') }}</dt><dd class="font-bold text-brand-600 dark:text-brand-400">{{ money(cart.total()) }}</dd></div>
                </dl>
                <button
                  type="button"
                  (click)="checkout()"
                  [disabled]="placing()"
                  class="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-60"
                >
                  @if (placing()) {
                    <span class="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></span>
                  } @else {
                    <app-icon name="credit-card" [size]="18" /> {{ t('cart.checkout') }}
                  }
                </button>
                <p class="mt-3 text-center text-xs text-muted">{{ t('cart.mockNote') }}</p>
              </div>
            </aside>
          </div>
        </div>
      }
    </ng-container>
  `,
})
export class CartPageComponent {
  cart = inject(CartService);
  private shop = inject(ShopService);
  private ui = inject(UiService);
  private auth = inject(AuthService);
  router = inject(Router);
  private transloco = inject(TranslocoService);
  private lang = signal(this.transloco.getActiveLang());

  readonly placing = signal(false);
  readonly confirmed = signal<{ code: string; total: number } | null>(null);

  readonly remaining = computed(() => FREE_SHIPPING - this.cart.subtotal());

  constructor() {
    usePageTitle('cart.title');
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }

  money(v: number) {
    this.lang();
    return formatCurrency(v, this.transloco.getActiveLang());
  }

  checkout() {
    if (this.cart.items().length === 0) return;
    this.placing.set(true);
    const items = this.cart.items();
    setTimeout(() => {
      const order = this.shop.createOrder(items, { tutorId: this.auth.user()?.id ?? 1, fulfillment: 'delivery' });
      this.cart.clear();
      this.confirmed.set({ code: order.code, total: order.total });
      this.placing.set(false);
      this.ui.notifySuccess(this.transloco.translate('cart.orderPlaced'));
    }, 700);
  }
}
