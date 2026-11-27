import { ChangeDetectionStrategy, Component, Input, inject, signal } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import type { Vaccine } from '../../data/types';
import { formatDate } from '../../lib/format';
import { BadgeComponent } from '../ui/badge.component';
import { IconComponent } from '../ui/icon-base.component';
import { EmptyStateComponent } from '../ui/empty-state.component';

function isOverdue(nextDose?: string): boolean {
  if (!nextDose) return false;
  return new Date(nextDose).getTime() < Date.now();
}

/** Vaccination card / "carteirinha" — chronological with next-dose status. */
@Component({
  selector: 'app-vaccine-timeline',
  standalone: true,
  imports: [TranslocoModule, BadgeComponent, IconComponent, EmptyStateComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      @if (vaccines.length === 0) {
        <app-empty-state icon="syringe" [title]="t('vaccines.empty')" [description]="t('vaccines.emptyDesc')" />
      } @else {
        <ol class="relative space-y-5 border-l border-themed pl-6">
          @for (v of vaccines; track v.id) {
            <li class="relative">
              <span class="absolute -left-[31px] flex h-6 w-6 items-center justify-center rounded-full bg-brand-500 text-white" style="box-shadow: 0 0 0 4px var(--tx-card-bg)">
                <app-icon name="syringe" [size]="12" />
              </span>
              <div class="rounded-xl border border-themed p-4">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <p class="font-semibold text-heading">{{ v.name }}</p>
                  @if (v.nextDose) {
                    <app-badge [color]="overdue(v.nextDose) ? 'error' : 'success'" [dot]="true">
                      {{ overdue(v.nextDose) ? t('vaccines.overdue') : t('vaccines.nextDose') }}
                    </app-badge>
                  }
                </div>
                <dl class="mt-2 grid grid-cols-2 gap-2 text-xs text-muted sm:grid-cols-4">
                  <div>
                    <dt>{{ t('vaccines.applied') }}</dt>
                    <dd class="font-medium text-body">{{ date(v.date) }}</dd>
                  </div>
                  @if (v.nextDose) {
                    <div>
                      <dt>{{ t('vaccines.next') }}</dt>
                      <dd [class]="'font-medium ' + (overdue(v.nextDose) ? 'text-error-500' : 'text-body')">{{ date(v.nextDose) }}</dd>
                    </div>
                  }
                  <div>
                    <dt>{{ t('vaccines.vet') }}</dt>
                    <dd class="font-medium text-body">{{ v.vet }}</dd>
                  </div>
                  <div>
                    <dt>{{ t('vaccines.batch') }}</dt>
                    <dd class="font-medium text-body">{{ v.batch }}</dd>
                  </div>
                </dl>
              </div>
            </li>
          }
        </ol>
      }
    </ng-container>
  `,
})
export class VaccineTimelineComponent {
  private transloco = inject(TranslocoService);
  private lang = signal(this.transloco.getActiveLang());

  @Input() vaccines: Vaccine[] = [];

  constructor() {
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }

  overdue = isOverdue;
  date(iso: string) {
    this.lang();
    return formatDate(iso, this.transloco.getActiveLang());
  }
}
