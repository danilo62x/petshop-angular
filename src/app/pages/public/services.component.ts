import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule } from '@jsverse/transloco';
import { usePageTitle } from '../../core/page-title';
import { ShopService } from '../../core/services/shop.service';
import { IconComponent } from '../../components/ui/icon-base.component';
import { ServiceCardComponent } from '../../components/ps/service-card.component';

const STEPS = [
  { icon: 'scissors', key: 'choose' },
  { icon: 'calendar', key: 'schedule' },
  { icon: 'paw', key: 'enjoy' },
];

@Component({
  selector: 'app-services-page',
  standalone: true,
  imports: [RouterLink, TranslocoModule, IconComponent, ServiceCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8" *transloco="let t">
      <div class="mb-10 text-center">
        <h1 class="text-2xl font-bold text-heading sm:text-3xl">{{ t('services.title') }}</h1>
        <p class="mx-auto mt-2 max-w-2xl text-muted">{{ t('services.subtitle') }}</p>
      </div>

      <div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        @for (s of shop.services(); track s.id) {
          <app-service-card [service]="s" />
        }
      </div>

      <section class="mt-16">
        <h2 class="mb-8 text-center text-2xl font-bold text-heading">{{ t('services.howTitle') }}</h2>
        <div class="grid gap-6 sm:grid-cols-3">
          @for (step of steps; track step.key; let i = $index) {
            <div class="surface-card rounded-2xl border p-6 text-center">
              <span class="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                <app-icon [name]="step.icon" [size]="26" />
              </span>
              <p class="mt-4 text-sm font-semibold text-brand-600 dark:text-brand-400">{{ t('common.step') }} {{ i + 1 }}</p>
              <h3 class="mt-1 text-lg font-semibold text-heading">{{ t('services.steps.' + step.key + '.title') }}</h3>
              <p class="mt-2 text-sm text-muted">{{ t('services.steps.' + step.key + '.text') }}</p>
            </div>
          }
        </div>
        <div class="mt-10 text-center">
          <a routerLink="/agendar" class="inline-flex h-12 items-center gap-2 rounded-lg bg-brand-500 px-8 text-sm font-medium text-white transition hover:bg-brand-600">
            <app-icon name="calendar" [size]="18" /> {{ t('services.book') }}
          </a>
        </div>
      </section>
    </div>
  `,
})
export class ServicesPageComponent {
  shop = inject(ShopService);
  steps = STEPS;

  constructor() {
    usePageTitle('services.title');
  }
}
