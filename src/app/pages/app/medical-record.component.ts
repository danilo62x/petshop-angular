import { ChangeDetectionStrategy, Component, Input, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { usePageTitle, setLiteralTitle } from '../../core/page-title';
import { ShopService } from '../../core/services/shop.service';
import { petImage, tutorById } from '../../data/mock';
import { petHistory, petVaccines } from '../../data/query';
import { petAgeYears, petAgeMonths } from '../../lib/format';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { AvatarComponent } from '../../components/ui/avatar.component';
import { BadgeComponent } from '../../components/ui/badge.component';
import { TabsComponent } from '../../components/ui/tabs.component';
import { EmptyStateComponent } from '../../components/ui/empty-state.component';
import { IconComponent } from '../../components/ui/icon-base.component';
import { SpeciesIconComponent } from '../../components/ps/species-icon.component';
import { EvolutionFormComponent } from '../../components/ps/evolution-form.component';
import { MedicalRecordTimelineComponent } from '../../components/ps/medical-record-timeline.component';
import { VaccineTimelineComponent } from '../../components/ps/vaccine-timeline.component';

@Component({
  selector: 'app-medical-record-page',
  standalone: true,
  imports: [
    RouterLink,
    TranslocoModule,
    PageHeaderComponent,
    AvatarComponent,
    BadgeComponent,
    TabsComponent,
    EmptyStateComponent,
    IconComponent,
    SpeciesIconComponent,
    EvolutionFormComponent,
    MedicalRecordTimelineComponent,
    VaccineTimelineComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      @if (!pet()) {
        <app-empty-state icon="paw" [title]="t('record.notFound')">
          <a routerLink="/app/pets" class="text-sm font-medium text-brand-600">{{ t('common.back') }}</a>
        </app-empty-state>
      } @else {
        <app-page-header [title]="t('record.title')" [crumbs]="crumbs()" />

        <!-- Pet header -->
        <div class="surface-card rounded-2xl border p-6">
          <div class="flex flex-col gap-4 sm:flex-row sm:items-center">
            <app-avatar [src]="petImg(pet()!.photoSeed)" [name]="pet()!.name" size="xl" />
            <div class="flex-1">
              <h2 class="flex items-center gap-2 text-xl font-bold text-heading">
                <app-species-icon [species]="pet()!.species" [size]="20" class="text-brand-500" /> {{ pet()!.name }}
              </h2>
              <p class="text-sm text-muted">
                {{ pet()!.breed }} · {{ ageLabel() }} · {{ pet()!.weight }} kg · {{ t('pets.sexes.' + pet()!.sex) }}
              </p>
              <div class="mt-2 flex flex-wrap items-center gap-2">
                <app-badge color="gray" icon="paw">{{ t('species.' + pet()!.species) }}</app-badge>
                @for (c of pet()!.conditions; track c) {
                  <app-badge color="warning">{{ c }}</app-badge>
                }
              </div>
            </div>
            <div class="flex flex-col gap-2 text-sm text-muted">
              <span class="flex items-center gap-2"><app-icon name="user" [size]="15" /> {{ tutor()?.name }}</span>
              <span class="flex items-center gap-2"><app-icon name="phone" [size]="15" /> {{ tutor()?.phone }}</span>
              <span class="flex items-center gap-2"><app-icon name="mail" [size]="15" /> {{ tutor()?.email }}</span>
            </div>
          </div>

          <!-- Allergy alert — ALWAYS prominently visible -->
          <div class="mt-5">
            @if (pet()!.allergies.length > 0) {
              <div class="flex flex-wrap items-center gap-2 rounded-xl border border-error-200 bg-error-50 px-4 py-3 dark:border-error-500/30 dark:bg-error-500/10">
                <span class="flex items-center gap-2 text-sm font-semibold text-error-600 dark:text-error-400">
                  <app-icon name="alert-triangle" [size]="18" /> {{ t('record.allergyAlert') }}
                </span>
                @for (a of pet()!.allergies; track a) {
                  <app-badge color="error">{{ a }}</app-badge>
                }
              </div>
            } @else {
              <div class="flex items-center gap-2 rounded-xl border border-success-200 bg-success-50 px-4 py-3 text-sm font-medium text-success-700 dark:border-success-500/30 dark:bg-success-500/10 dark:text-success-500">
                <app-icon name="check-circle" [size]="18" /> {{ t('record.noAllergies') }}
              </div>
            }
          </div>
        </div>

        <!-- Tabs -->
        <div class="mt-5 surface-card rounded-2xl border p-6">
          <app-tabs [tabs]="tabItems()" [value]="tab()" (onChange)="tab.set($event)">
            @switch (tab()) {
              @case (0) {
                <div class="space-y-8">
                  <div class="surface-card rounded-2xl border p-5">
                    <h3 class="mb-4 flex items-center gap-2 text-base font-semibold text-heading">
                      <app-icon name="clipboard" [size]="18" class="text-brand-500" /> {{ t('evolution.newTitle') }}
                    </h3>
                    <app-evolution-form [petId]="pid()" />
                  </div>
                  <div>
                    <h3 class="mb-4 text-base font-semibold text-heading">{{ t('record.timeline.title') }}</h3>
                    <app-medical-record-timeline [records]="history()" />
                  </div>
                </div>
              }
              @case (1) {
                <div>
                  <h3 class="mb-4 flex items-center gap-2 text-base font-semibold text-heading">
                    <app-icon name="syringe" [size]="18" class="text-brand-500" /> {{ t('vaccines.title') }}
                  </h3>
                  <app-vaccine-timeline [vaccines]="petVacs()" />
                </div>
              }
            }
          </app-tabs>
        </div>
      }
    </ng-container>
  `,
})
export class MedicalRecordPageComponent {
  private shop = inject(ShopService);
  private transloco = inject(TranslocoService);
  private lang = signal(this.transloco.getActiveLang());

  readonly pid = signal(0);
  @Input() set id(v: string) {
    this.pid.set(Number(v));
    const p = this.shop.pets().find((x) => x.id === Number(v));
    if (p) setLiteralTitle(p.name);
  }

  readonly tab = signal(0);

  readonly pet = computed(() => this.shop.pets().find((p) => p.id === this.pid()));
  readonly tutor = computed(() => {
    const p = this.pet();
    return p ? tutorById(p.tutorId) : null;
  });
  readonly history = computed(() => petHistory(this.shop.records(), this.pid()));
  readonly petVacs = computed(() => petVaccines(this.shop.vaccines(), this.pid()));

  readonly crumbs = computed(() => {
    this.lang();
    return [
      { label: this.transloco.translate('appNav.pets'), href: '/app/pets', icon: 'paw' },
      { label: this.pet()?.name ?? '' },
    ];
  });

  readonly tabItems = computed(() => {
    this.lang();
    const t = (k: string) => this.transloco.translate(k);
    return [
      { label: t('record.tabs.consults'), icon: 'clipboard' },
      { label: t('record.tabs.vaccines'), icon: 'syringe' },
    ];
  });

  petImg = petImage;

  constructor() {
    usePageTitle();
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }

  ageLabel() {
    this.lang();
    const p = this.pet()!;
    return petAgeYears(p.birthdate) >= 1
      ? this.transloco.translate('pets.ageYears', { count: petAgeYears(p.birthdate) })
      : this.transloco.translate('pets.ageMonths', { count: petAgeMonths(p.birthdate) });
  }
}
