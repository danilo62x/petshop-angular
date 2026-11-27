import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import type { ApexOptions } from 'apexcharts';
import { usePageTitle } from '../../core/page-title';
import { AuthService } from '../../core/services/auth.service';
import { ShopService } from '../../core/services/shop.service';
import { SALES_SERIES } from '../../data/mock';
import { metrics, appointmentsByService, bestSellingFromOrders, lowStock, todaysAppointments } from '../../data/query';
import { formatCurrency } from '../../lib/format';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { StatsCardComponent } from '../../components/ui/stats-card.component';
import { ApexChartComponent } from '../../components/ui/apex-chart.component';
import { IconComponent } from '../../components/ui/icon-base.component';
import { AppointmentRowComponent } from '../../components/ps/appointment-row.component';
import { StockBadgeComponent } from '../../components/ps/stock-badge.component';

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [RouterLink, TranslocoModule, PageHeaderComponent, StatsCardComponent, ApexChartComponent, IconComponent, AppointmentRowComponent, StockBadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('dashboard.title')" [subtitle]="t('dashboard.welcome', { name: auth.user()?.name ?? '' })" />

      <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <app-stats-card [title]="t('dashboard.kpis.revenue')" [value]="money(m().revenue)" icon="dollar" accent="success" trend="up" trendValue="9%" />
        <app-stats-card [title]="t('dashboard.kpis.today')" [value]="m().todayAppointments" icon="calendar" accent="brand" trend="up" trendValue="4%" />
        <app-stats-card [title]="t('dashboard.kpis.petsAttended')" [value]="m().petsAttended" icon="paw" accent="info" trend="up" trendValue="12%" />
        <app-stats-card [title]="t('dashboard.kpis.productsSold')" [value]="m().productsSold" icon="package" accent="warning" />
      </div>

      <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div class="surface-card rounded-2xl border p-5 xl:col-span-2">
          <h3 class="text-base font-semibold text-heading">{{ t('dashboard.salesTitle') }}</h3>
          <div class="mt-4">
            <app-apex-chart type="area" [height]="300" [series]="salesSeries(t)" [options]="salesOptions" />
          </div>
        </div>

        <div class="surface-card rounded-2xl border p-5">
          <h3 class="text-base font-semibold text-heading">{{ t('dashboard.byServiceTitle') }}</h3>
          <div class="mt-4">
            <app-apex-chart type="donut" [height]="300" [series]="donutSeries()" [options]="donutOptions()" />
          </div>
        </div>
      </div>

      <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div class="surface-card rounded-2xl border p-5 xl:col-span-2">
          <div class="flex items-center justify-between">
            <h3 class="text-base font-semibold text-heading">{{ t('dashboard.todayTitle') }}</h3>
            <a routerLink="/app/agenda" class="text-sm font-medium text-brand-600 hover:text-brand-700">{{ t('common.viewAll') }}</a>
          </div>
          @if (today().length === 0) {
            <p class="mt-6 text-center text-sm text-muted">{{ t('dashboard.noToday') }}</p>
          } @else {
            <div class="mt-4 space-y-3">
              @for (a of today(); track a.id) {
                <app-appointment-row [appointment]="a" (onStart)="onStart($event)" />
              }
            </div>
          }
        </div>

        <div class="space-y-5">
          <div class="surface-card rounded-2xl border p-5">
            <div class="flex items-center justify-between">
              <h3 class="text-base font-semibold text-heading">{{ t('dashboard.lowStockTitle') }}</h3>
              <a routerLink="/app/produtos" class="text-sm font-medium text-brand-600 hover:text-brand-700">{{ t('common.viewAll') }}</a>
            </div>
            @if (low().length === 0) {
              <p class="mt-4 text-sm text-muted">{{ t('dashboard.noLowStock') }}</p>
            } @else {
              <ul class="mt-4 space-y-3">
                @for (p of low(); track p.id) {
                  <li class="flex items-center gap-3">
                    <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-warning-50 text-warning-600 dark:bg-warning-500/15">
                      <app-icon name="package" [size]="16" />
                    </span>
                    <p class="min-w-0 flex-1 truncate text-sm font-medium text-heading">{{ p.name }}</p>
                    <app-stock-badge [product]="p" />
                  </li>
                }
              </ul>
            }
          </div>

          <div class="surface-card rounded-2xl border p-5">
            <h3 class="text-base font-semibold text-heading">{{ t('dashboard.bestSellersTitle') }}</h3>
            <ul class="mt-4 space-y-3">
              @for (x of top(); track x.product.id; let i = $index) {
                <li class="flex items-center gap-3">
                  <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-sm font-bold text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">{{ i + 1 }}</span>
                  <p class="min-w-0 flex-1 truncate text-sm font-medium text-heading">{{ x.product.name }}</p>
                  <span class="text-sm text-muted">{{ t('dashboard.unitsSold', { count: x.qty }) }}</span>
                </li>
              }
            </ul>
          </div>
        </div>
      </div>
    </ng-container>
  `,
})
export class DashboardPageComponent {
  auth = inject(AuthService);
  private shop = inject(ShopService);
  private transloco = inject(TranslocoService);
  private lang = signal(this.transloco.getActiveLang());

  readonly m = computed(() => metrics(this.shop.orders(), this.shop.appointments()));
  readonly byService = computed(() => appointmentsByService(this.shop.appointments(), this.shop.services()));
  readonly top = computed(() => bestSellingFromOrders(this.shop.orders(), this.shop.products(), 5));
  readonly today = computed(() => todaysAppointments(this.shop.appointments()).slice(0, 5));
  readonly low = computed(() => lowStock(this.shop.products()).slice(0, 5));

  readonly salesOptions: ApexOptions = {
    chart: { type: 'area' },
    xaxis: { categories: SALES_SERIES.categories },
    fill: { type: 'gradient', gradient: { shadeIntensity: 1, opacityFrom: 0.4, opacityTo: 0.05 } },
    stroke: { curve: 'smooth', width: 2 },
    colors: ['#465fff'],
  };

  readonly donutSeries = computed(() => this.byService().map((x) => x.count));
  readonly donutOptions = computed<ApexOptions>(() => ({
    labels: this.byService().map((x) => x.service.name),
    legend: { position: 'bottom' },
    dataLabels: { enabled: true },
    plotOptions: { pie: { donut: { size: '62%' } } },
  }));

  constructor() {
    usePageTitle('dashboard.title');
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }

  salesSeries(t: (k: string) => string) {
    return [{ name: t('dashboard.legendSales'), data: SALES_SERIES.revenue }];
  }

  money(v: number) {
    this.lang();
    return formatCurrency(v, this.transloco.getActiveLang());
  }

  onStart(a: import('../../data/types').Appointment) {
    this.shop.setAppointmentStatus(a.id, a.status === 'in_progress' ? 'completed' : 'in_progress');
  }
}
