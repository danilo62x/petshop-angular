import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { usePageTitle } from '../../core/page-title';
import { ShopService } from '../../core/services/shop.service';
import { UiService } from '../../core/services/ui.service';
import { todaysAppointments, weekAppointments } from '../../data/query';
import { formatDate } from '../../lib/format';
import type { Appointment } from '../../data/types';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { EmptyStateComponent } from '../../components/ui/empty-state.component';
import { AppointmentRowComponent } from '../../components/ps/appointment-row.component';

type View = 'day' | 'week';

@Component({
  selector: 'app-agenda-page',
  standalone: true,
  imports: [TranslocoModule, PageHeaderComponent, EmptyStateComponent, AppointmentRowComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('agenda.title')" [subtitle]="t('agenda.subtitle')" [hasAction]="true">
        <div class="inline-flex rounded-lg border border-themed p-1">
          @for (v of views; track v) {
            <button
              type="button"
              (click)="view.set(v)"
              [class]="'rounded-md px-4 py-1.5 text-sm font-medium transition ' + (view() === v ? 'bg-brand-500 text-white' : 'text-body hover:text-heading')"
            >{{ t('agenda.' + v + 'View') }}</button>
          }
        </div>
      </app-page-header>

      <div class="mb-6 grid grid-cols-3 gap-4">
        <div class="surface-card rounded-xl border p-4 text-center"><p class="text-2xl font-bold text-heading">{{ stats().total }}</p><p class="text-xs text-muted">{{ t('agenda.total') }}</p></div>
        <div class="surface-card rounded-xl border p-4 text-center"><p class="text-2xl font-bold text-heading">{{ stats().scheduled }}</p><p class="text-xs text-muted">{{ t('appointments.statuses.scheduled') }}</p></div>
        <div class="surface-card rounded-xl border p-4 text-center"><p class="text-2xl font-bold text-heading">{{ stats().completed }}</p><p class="text-xs text-muted">{{ t('appointments.statuses.completed') }}</p></div>
      </div>

      @if (list().length === 0) {
        <div class="surface-card rounded-2xl border">
          <app-empty-state icon="calendar" [title]="t('agenda.empty')" [description]="t('agenda.emptyDesc')" />
        </div>
      } @else if (view() === 'day') {
        <div class="space-y-3">
          @for (a of list(); track a.id) {
            <app-appointment-row [appointment]="a" (onStart)="handleStart($event)" />
          }
        </div>
      } @else {
        <div class="space-y-6">
          @for (group of grouped(); track group.date) {
            <div>
              <h3 class="mb-3 text-sm font-semibold text-heading">{{ dateFmt(group.date) }}</h3>
              <div class="space-y-3">
                @for (a of group.items; track a.id) {
                  <app-appointment-row [appointment]="a" (onStart)="handleStart($event)" />
                }
              </div>
            </div>
          }
        </div>
      }
    </ng-container>
  `,
})
export class AgendaPageComponent {
  private shop = inject(ShopService);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);
  private lang = signal(this.transloco.getActiveLang());

  readonly views: View[] = ['day', 'week'];
  readonly view = signal<View>('day');

  readonly list = computed(() =>
    this.view() === 'day' ? todaysAppointments(this.shop.appointments()) : weekAppointments(this.shop.appointments(), 7)
  );

  readonly grouped = computed(() => {
    const map = new Map<string, Appointment[]>();
    this.list().forEach((a) => {
      const key = a.datetime.slice(0, 10);
      const arr = map.get(key) ?? [];
      arr.push(a);
      map.set(key, arr);
    });
    return [...map.entries()].map(([date, items]) => ({ date, items }));
  });

  readonly stats = computed(() => {
    const l = this.list();
    return {
      total: l.length,
      scheduled: l.filter((a) => a.status === 'scheduled').length,
      completed: l.filter((a) => a.status === 'completed').length,
    };
  });

  constructor() {
    usePageTitle('agenda.title');
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }

  dateFmt(d: string) {
    this.lang();
    return formatDate(d, this.transloco.getActiveLang());
  }

  handleStart(a: Appointment) {
    const next = a.status === 'in_progress' ? 'completed' : 'in_progress';
    this.shop.setAppointmentStatus(a.id, next);
    this.ui.notifySuccess(this.transloco.translate(next === 'completed' ? 'agenda.completedToast' : 'agenda.startedToast'));
  }
}
