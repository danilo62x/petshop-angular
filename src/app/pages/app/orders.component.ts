import { ChangeDetectionStrategy, Component, computed, inject, signal, viewChild, TemplateRef } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { usePageTitle } from '../../core/page-title';
import { ShopService } from '../../core/services/shop.service';
import { tutorById } from '../../data/mock';
import { formatCurrency, formatDate } from '../../lib/format';
import type { Order } from '../../data/types';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { DataTableComponent, DataColumn } from '../../components/ui/data-table.component';
import { ModalComponent } from '../../components/ui/modal.component';
import { IconComponent } from '../../components/ui/icon-base.component';
import { OrderStatusPillComponent } from '../../components/ps/status-pill.component';

@Component({
  selector: 'app-orders-page',
  standalone: true,
  imports: [TranslocoModule, PageHeaderComponent, DataTableComponent, ModalComponent, IconComponent, OrderStatusPillComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('orders.title')" [subtitle]="t('orders.subtitle')" />

      <app-data-table [columns]="columns()" [data]="shop.orders()" [pageSize]="10" />

      <ng-template #codeCell let-o><span class="font-medium text-heading">{{ o.code }}</span></ng-template>
      <ng-template #dateCell let-o>{{ dateFmt(o.date) }}</ng-template>
      <ng-template #totalCell let-o><span class="font-semibold text-heading">{{ money(o.total) }}</span></ng-template>
      <ng-template #statusCell let-o><app-order-status-pill [status]="o.status" /></ng-template>
      <ng-template #actionsCell let-o>
        <button type="button" (click)="selected.set(o)" class="flex items-center gap-1.5 rounded-lg border border-themed px-2.5 py-1.5 text-xs font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">
          <app-icon name="eye" [size]="13" /> {{ t('common.viewDetails') }}
        </button>
      </ng-template>

      <app-modal [open]="selected() !== null" (closed)="selected.set(null)" [title]="selected() ? t('orders.detailTitle', { code: selected()!.code }) : ''" size="lg">
        @if (selected(); as sel) {
          <div class="space-y-5">
            <div class="grid gap-4 sm:grid-cols-3">
              <div><p class="text-xs text-muted">{{ t('orders.columns.customer') }}</p><p class="font-medium text-heading">{{ tutor(sel)?.name }}</p></div>
              <div><p class="text-xs text-muted">{{ t('orders.columns.date') }}</p><p class="font-medium text-heading">{{ dateFmt(sel.date) }}</p></div>
              <div><p class="text-xs text-muted">{{ t('orders.fulfillment') }}</p><p class="font-medium text-heading">{{ t('orders.fulfillments.' + sel.fulfillment) }}</p></div>
            </div>

            <div class="flex items-center justify-between rounded-xl border border-themed p-3">
              <span class="text-sm text-muted">{{ t('orders.columns.status') }}</span>
              <app-order-status-pill [status]="sel.status" />
            </div>

            <div class="overflow-hidden rounded-xl border border-themed">
              <table class="w-full text-left text-sm">
                <thead>
                  <tr class="border-b border-themed text-muted">
                    <th class="px-4 py-2.5 font-medium">{{ t('orders.item') }}</th>
                    <th class="px-4 py-2.5 text-center font-medium">{{ t('orders.qty') }}</th>
                    <th class="px-4 py-2.5 text-right font-medium">{{ t('orders.unitPrice') }}</th>
                    <th class="px-4 py-2.5 text-right font-medium">{{ t('orders.lineTotal') }}</th>
                  </tr>
                </thead>
                <tbody>
                  @for (it of sel.items; track it.productId) {
                    <tr class="border-b border-themed last:border-0">
                      <td class="px-4 py-2.5 text-body">{{ it.name }}</td>
                      <td class="px-4 py-2.5 text-center text-body">{{ it.qty }}</td>
                      <td class="px-4 py-2.5 text-right text-body">{{ money(it.price) }}</td>
                      <td class="px-4 py-2.5 text-right font-medium text-heading">{{ money(it.price * it.qty) }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>

            <div class="flex items-center justify-between border-t border-themed pt-4">
              <span class="text-base font-semibold text-heading">{{ t('orders.total') }}</span>
              <span class="text-lg font-bold text-brand-600 dark:text-brand-400">{{ money(sel.total) }}</span>
            </div>
          </div>
        }
      </app-modal>
    </ng-container>
  `,
})
export class OrdersPageComponent {
  shop = inject(ShopService);
  private transloco = inject(TranslocoService);
  private lang = signal(this.transloco.getActiveLang());

  readonly selected = signal<Order | null>(null);

  private codeCell = viewChild<TemplateRef<{ $implicit: Order }>>('codeCell');
  private dateCell = viewChild<TemplateRef<{ $implicit: Order }>>('dateCell');
  private totalCell = viewChild<TemplateRef<{ $implicit: Order }>>('totalCell');
  private statusCell = viewChild<TemplateRef<{ $implicit: Order }>>('statusCell');
  private actionsCell = viewChild<TemplateRef<{ $implicit: Order }>>('actionsCell');

  readonly columns = computed<DataColumn<Order>[]>(() => {
    this.lang();
    const t = (k: string) => this.transloco.translate(k);
    return [
      { key: 'code', header: t('orders.columns.code'), cell: this.codeCell() },
      { key: 'tutor', header: t('orders.columns.customer'), accessor: (o) => tutorById(o.tutorId)?.name ?? '—' },
      { key: 'date', header: t('orders.columns.date'), cell: this.dateCell() },
      { key: 'items', header: t('orders.columns.items'), accessor: (o) => o.items.reduce((s, i) => s + i.qty, 0) },
      { key: 'total', header: t('orders.columns.total'), cell: this.totalCell() },
      { key: 'status', header: t('orders.columns.status'), cell: this.statusCell() },
      { key: 'actions', header: t('orders.columns.actions'), sortable: false, cell: this.actionsCell() },
    ];
  });

  constructor() {
    usePageTitle('orders.title');
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }

  tutor(o: Order) {
    return tutorById(o.tutorId);
  }
  money(v: number) {
    this.lang();
    return formatCurrency(v, this.transloco.getActiveLang());
  }
  dateFmt(iso: string) {
    this.lang();
    return formatDate(iso, this.transloco.getActiveLang());
  }
}
