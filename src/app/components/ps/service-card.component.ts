import { ChangeDetectionStrategy, Component, Input, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import type { Service } from '../../data/types';
import { formatCurrency } from '../../lib/format';
import { IconComponent } from '../ui/icon-base.component';

@Component({
  selector: 'app-service-card',
  standalone: true,
  imports: [RouterLink, TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="surface-card flex flex-col rounded-2xl border p-6 transition hover:shadow-theme-md" *transloco="let t">
      <span class="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
        <app-icon [name]="service.icon" [size]="26" />
      </span>
      <h3 class="mt-5 text-lg font-semibold text-heading">{{ service.name }}</h3>
      <p class="mt-2 flex-1 text-sm text-muted">{{ service.description }}</p>
      <div class="mt-4 flex items-center gap-4 text-sm text-muted">
        <span class="flex items-center gap-1.5">
          <app-icon name="clock" [size]="15" /> {{ service.duration }} {{ t('common.minutes') }}
        </span>
        <span class="font-semibold text-brand-600 dark:text-brand-400">{{ price() }}</span>
      </div>
      <a
        [routerLink]="['/agendar']"
        [queryParams]="{ servico: service.slug }"
        class="mt-5 flex h-11 items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600"
      >
        <app-icon name="calendar" [size]="16" /> {{ t('services.book') }}
      </a>
    </div>
  `,
})
export class ServiceCardComponent {
  private transloco = inject(TranslocoService);
  private lang = signal(this.transloco.getActiveLang());

  @Input({ required: true }) service!: Service;

  constructor() {
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }

  price() {
    this.lang();
    return formatCurrency(this.service.price, this.transloco.getActiveLang());
  }
}
