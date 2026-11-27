import { ChangeDetectionStrategy, Component, Input, inject, signal } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import type { MedicalRecord } from '../../data/types';
import { formatDateTime } from '../../lib/format';
import { BadgeComponent } from '../ui/badge.component';
import { IconComponent } from '../ui/icon-base.component';
import { EmptyStateComponent } from '../ui/empty-state.component';

/** Chronological list of veterinary consultations (prontuário). */
@Component({
  selector: 'app-medical-record-timeline',
  standalone: true,
  imports: [TranslocoModule, BadgeComponent, IconComponent, EmptyStateComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      @if (records.length === 0) {
        <app-empty-state icon="clipboard" [title]="t('record.timeline.empty')" [description]="t('record.timeline.emptyDesc')" />
      } @else {
        <ol class="relative space-y-6 border-l border-themed pl-6">
          @for (r of records; track r.id) {
            <li class="relative">
              <span class="absolute -left-[31px] flex h-6 w-6 items-center justify-center rounded-full bg-brand-500 text-white" style="box-shadow: 0 0 0 4px var(--tx-card-bg)">
                <app-icon name="clipboard" [size]="12" />
              </span>
              <div class="rounded-xl border border-themed p-4">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p class="text-sm font-semibold text-heading">{{ r.vet }}</p>
                    <p class="text-xs text-muted">{{ dateTime(r.date) }}</p>
                  </div>
                  <app-badge color="brand" icon="weight">{{ r.weight }} kg</app-badge>
                </div>
                <dl class="mt-3 space-y-2 text-sm">
                  @if (r.complaint) {
                    <div>
                      <dt class="text-xs font-medium uppercase tracking-wide text-muted">{{ t('evolution.complaint') }}</dt>
                      <dd class="text-body">{{ r.complaint }}</dd>
                    </div>
                  }
                  @if (r.exam) {
                    <div>
                      <dt class="text-xs font-medium uppercase tracking-wide text-muted">{{ t('evolution.exam') }}</dt>
                      <dd class="text-body">{{ r.exam }}</dd>
                    </div>
                  }
                  @if (r.diagnosis) {
                    <div>
                      <dt class="text-xs font-medium uppercase tracking-wide text-muted">{{ t('evolution.diagnosis') }}</dt>
                      <dd class="text-body">{{ r.diagnosis }}</dd>
                    </div>
                  }
                  @if (r.prescription) {
                    <div>
                      <dt class="text-xs font-medium uppercase tracking-wide text-muted">{{ t('evolution.prescription') }}</dt>
                      <dd class="text-body">{{ r.prescription }}</dd>
                    </div>
                  }
                </dl>
              </div>
            </li>
          }
        </ol>
      }
    </ng-container>
  `,
})
export class MedicalRecordTimelineComponent {
  private transloco = inject(TranslocoService);
  private lang = signal(this.transloco.getActiveLang());

  @Input() records: MedicalRecord[] = [];

  constructor() {
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }

  dateTime(iso: string) {
    this.lang();
    return formatDateTime(iso, this.transloco.getActiveLang());
  }
}
