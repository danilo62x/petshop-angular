import { ChangeDetectionStrategy, Component, computed, inject, signal, viewChild, TemplateRef } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { usePageTitle } from '../../core/page-title';
import { ShopService } from '../../core/services/shop.service';
import { petImage, tutorById } from '../../data/mock';
import { petHistory, petVaccines } from '../../data/query';
import { petAgeYears, formatDate } from '../../lib/format';
import type { Pet, Species } from '../../data/types';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { DataTableComponent, DataColumn } from '../../components/ui/data-table.component';
import { AvatarComponent } from '../../components/ui/avatar.component';
import { BadgeComponent } from '../../components/ui/badge.component';
import { DrawerComponent } from '../../components/ui/drawer.component';
import { IconComponent } from '../../components/ui/icon-base.component';
import { SpeciesIconComponent } from '../../components/ps/species-icon.component';
import { petAgeLabel } from '../../components/ps/pet-card.component';

@Component({
  selector: 'app-pets-page',
  standalone: true,
  imports: [
    RouterLink,
    TranslocoModule,
    PageHeaderComponent,
    DataTableComponent,
    AvatarComponent,
    BadgeComponent,
    DrawerComponent,
    IconComponent,
    SpeciesIconComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('appNav.pets')" [subtitle]="t('pets.subtitle')" />

      <div class="mb-4 flex flex-wrap gap-2">
        @for (s of speciesOptions; track s) {
          <button
            type="button"
            (click)="speciesFilter.set(s)"
            [class]="'rounded-full border px-4 py-1.5 text-sm font-medium transition ' + (speciesFilter() === s ? 'border-brand-500 bg-brand-500 text-white' : 'border-themed text-body hover:border-brand-300')"
          >{{ s === 'all' ? t('common.all') : t('species.' + s) }}</button>
        }
      </div>

      <app-data-table [columns]="columns()" [data]="filtered()" [pageSize]="10" />

      <ng-template #petCell let-p>
        <div class="flex items-center gap-3">
          <app-avatar [src]="petImg(p.photoSeed)" [name]="p.name" size="sm" />
          <div>
            <p class="flex items-center gap-1.5 font-medium text-heading">
              <app-species-icon [species]="p.species" [size]="14" class="text-brand-500" /> {{ p.name }}
            </p>
            <p class="text-xs text-muted">{{ p.breed }}</p>
          </div>
        </div>
      </ng-template>

      <ng-template #ageCell let-p>{{ ageLabel(p) }}</ng-template>
      <ng-template #weightCell let-p>{{ p.weight }} kg</ng-template>
      <ng-template #allergiesCell let-p>
        @if (p.allergies.length > 0) {
          <app-badge color="error" icon="alert-triangle">{{ p.allergies.length }}</app-badge>
        } @else {
          <span class="text-xs text-muted">—</span>
        }
      </ng-template>
      <ng-template #actionsCell let-p>
        <div class="flex items-center gap-2">
          <button type="button" (click)="selected.set(p)" class="rounded-lg border border-themed px-2.5 py-1.5 text-xs font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">{{ t('pets.view') }}</button>
          <a [routerLink]="['/app/prontuario', p.id]" class="rounded-lg bg-brand-500 px-2.5 py-1.5 text-xs font-medium text-white transition hover:bg-brand-600">{{ t('pets.record') }}</a>
        </div>
      </ng-template>

      <app-drawer [open]="selected() !== null" [title]="selected()?.name" width="max-w-lg" (closed)="selected.set(null)">
        @if (selected(); as sel) {
          <div class="space-y-6">
            <div class="flex items-center gap-4">
              <app-avatar [src]="petImg(sel.photoSeed)" [name]="sel.name" size="xl" />
              <div>
                <p class="flex items-center gap-1.5 text-lg font-bold text-heading">
                  <app-species-icon [species]="sel.species" [size]="18" class="text-brand-500" /> {{ sel.name }}
                </p>
                <p class="text-sm text-muted">{{ sel.breed }}</p>
                <p class="text-sm text-muted">{{ ageLabel(sel) }} · {{ sel.weight }} kg · {{ t('pets.sexes.' + sel.sex) }}</p>
              </div>
            </div>

            <div class="rounded-xl border border-themed p-4">
              <p class="text-xs font-medium uppercase tracking-wide text-muted">{{ t('pets.tutor') }}</p>
              <p class="mt-1 font-medium text-heading">{{ tutor(sel)?.name }}</p>
              <p class="text-sm text-muted">{{ tutor(sel)?.phone }}</p>
              <p class="text-sm text-muted">{{ tutor(sel)?.email }}</p>
            </div>

            @if (sel.allergies.length > 0) {
              <div class="rounded-xl border border-error-200 bg-error-50 p-4 dark:border-error-500/30 dark:bg-error-500/10">
                <p class="flex items-center gap-2 text-sm font-semibold text-error-600 dark:text-error-400">
                  <app-icon name="alert-triangle" [size]="16" /> {{ t('pets.allergiesTitle') }}
                </p>
                <div class="mt-2 flex flex-wrap gap-2">
                  @for (a of sel.allergies; track a) { <app-badge color="error">{{ a }}</app-badge> }
                </div>
              </div>
            }

            @if (sel.conditions.length > 0) {
              <div class="rounded-xl border border-themed p-4">
                <p class="text-xs font-medium uppercase tracking-wide text-muted">{{ t('pets.conditions') }}</p>
                <div class="mt-2 flex flex-wrap gap-2">
                  @for (c of sel.conditions; track c) { <app-badge color="warning">{{ c }}</app-badge> }
                </div>
              </div>
            }

            <div>
              <p class="mb-2 text-sm font-semibold text-heading">{{ t('pets.vaccines') }}</p>
              @if (detailVaccines(sel).length === 0) {
                <p class="text-sm text-muted">{{ t('vaccines.empty') }}</p>
              } @else {
                <ul class="space-y-2">
                  @for (v of detailVaccines(sel).slice(0, 3); track v.id) {
                    <li class="flex items-center justify-between rounded-lg border border-themed px-3 py-2 text-sm">
                      <span class="font-medium text-body">{{ v.name }}</span>
                      <span class="text-xs text-muted">{{ dateFmt(v.date) }}</span>
                    </li>
                  }
                </ul>
              }
            </div>

            <a [routerLink]="['/app/prontuario', sel.id]" class="flex h-11 items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600">
              <app-icon name="clipboard" [size]="16" /> {{ t('pets.openRecord', { count: detailHistory(sel).length }) }}
            </a>
          </div>
        }
      </app-drawer>
    </ng-container>
  `,
})
export class PetsPageComponent {
  private shop = inject(ShopService);
  private transloco = inject(TranslocoService);
  private lang = signal(this.transloco.getActiveLang());

  readonly speciesOptions: (Species | 'all')[] = ['all', 'dog', 'cat', 'other'];
  readonly speciesFilter = signal<Species | 'all'>('all');
  readonly selected = signal<Pet | null>(null);

  private petCell = viewChild<TemplateRef<{ $implicit: Pet }>>('petCell');
  private ageCell = viewChild<TemplateRef<{ $implicit: Pet }>>('ageCell');
  private weightCell = viewChild<TemplateRef<{ $implicit: Pet }>>('weightCell');
  private allergiesCell = viewChild<TemplateRef<{ $implicit: Pet }>>('allergiesCell');
  private actionsCell = viewChild<TemplateRef<{ $implicit: Pet }>>('actionsCell');

  readonly filtered = computed(() => {
    const f = this.speciesFilter();
    const pets = this.shop.pets();
    return f === 'all' ? pets : pets.filter((p) => p.species === f);
  });

  readonly columns = computed<DataColumn<Pet>[]>(() => {
    this.lang();
    const t = (k: string) => this.transloco.translate(k);
    return [
      { key: 'name', header: t('pets.columns.pet'), cell: this.petCell() },
      { key: 'tutor', header: t('pets.columns.tutor'), accessor: (p) => tutorById(p.tutorId)?.name ?? '—' },
      { key: 'birthdate', header: t('pets.columns.age'), accessor: (p) => petAgeYears(p.birthdate), cell: this.ageCell() },
      { key: 'weight', header: t('pets.columns.weight'), cell: this.weightCell() },
      { key: 'allergies', header: t('pets.columns.allergies'), sortable: false, cell: this.allergiesCell() },
      { key: 'actions', header: t('pets.columns.actions'), sortable: false, cell: this.actionsCell() },
    ];
  });

  petImg = petImage;

  constructor() {
    usePageTitle('appNav.pets');
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }

  ageLabel(p: Pet) {
    this.lang();
    return petAgeLabel(p, (k, o) => this.transloco.translate(k, o));
  }
  tutor(p: Pet) {
    return tutorById(p.tutorId);
  }
  detailVaccines(p: Pet) {
    return petVaccines(this.shop.vaccines(), p.id);
  }
  detailHistory(p: Pet) {
    return petHistory(this.shop.records(), p.id);
  }
  dateFmt(iso: string) {
    this.lang();
    return formatDate(iso, this.transloco.getActiveLang());
  }
}
