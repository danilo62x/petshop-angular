import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { usePageTitle } from '../../core/page-title';
import { IconComponent } from '../../components/ui/icon-base.component';

const VALUES = [
  { icon: 'heart', key: 'value1' },
  { icon: 'stethoscope', key: 'value2' },
  { icon: 'shield-check', key: 'value3' },
];

@Component({
  selector: 'app-about-page',
  standalone: true,
  imports: [TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div *transloco="let t">
      <section class="border-b border-themed">
        <div class="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div>
            <h1 class="text-2xl font-bold text-heading sm:text-title-md">{{ t('about.title') }}</h1>
            <p class="mt-4 text-lg text-muted">{{ t('about.subtitle') }}</p>
            <p class="mt-4 text-body">{{ t('about.missionText') }}</p>
            <div class="mt-8 grid grid-cols-3 gap-6">
              <div><p class="text-2xl font-bold text-heading">15+</p><p class="text-sm text-muted">{{ t('about.statsYears') }}</p></div>
              <div><p class="text-2xl font-bold text-heading">12k+</p><p class="text-sm text-muted">{{ t('about.statsPets') }}</p></div>
              <div><p class="text-2xl font-bold text-heading">4.9</p><p class="text-sm text-muted">{{ t('about.statsRating') }}</p></div>
            </div>
          </div>
          <img src="https://images.unsplash.com/photo-1601758124510-52d02ddb7cbd?w=720&h=560&fit=crop&q=70&auto=format" alt="" class="aspect-[4/3] w-full rounded-3xl object-cover shadow-theme-lg" />
        </div>
      </section>

      <section class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 class="mb-8 text-center text-2xl font-bold text-heading">{{ t('about.valuesTitle') }}</h2>
        <div class="grid gap-6 sm:grid-cols-3">
          @for (v of values; track v.key) {
            <div class="surface-card rounded-2xl border p-6">
              <span class="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                <app-icon [name]="v.icon" [size]="24" />
              </span>
              <h3 class="mt-4 text-lg font-semibold text-heading">{{ t('about.' + v.key + 'Title') }}</h3>
              <p class="mt-2 text-sm text-muted">{{ t('about.' + v.key + 'Text') }}</p>
            </div>
          }
        </div>
      </section>
    </div>
  `,
})
export class AboutPageComponent {
  values = VALUES;
  constructor() {
    usePageTitle('about.title');
  }
}
