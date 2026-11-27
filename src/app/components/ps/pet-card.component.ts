import { ChangeDetectionStrategy, Component, Input, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import type { Pet } from '../../data/types';
import { petImage, tutorById } from '../../data/mock';
import { petAgeYears, petAgeMonths } from '../../lib/format';
import { AvatarComponent } from '../ui/avatar.component';
import { BadgeComponent } from '../ui/badge.component';
import { IconComponent } from '../ui/icon-base.component';
import { SpeciesIconComponent } from './species-icon.component';

/** Localised "N anos" / "N meses" label for a pet's age. */
export function petAgeLabel(pet: Pet, t: (k: string, o?: Record<string, unknown>) => string): string {
  const years = petAgeYears(pet.birthdate);
  if (years >= 1) return t('pets.ageYears', { count: years });
  return t('pets.ageMonths', { count: petAgeMonths(pet.birthdate) });
}

@Component({
  selector: 'app-pet-card',
  standalone: true,
  imports: [RouterLink, TranslocoModule, AvatarComponent, BadgeComponent, IconComponent, SpeciesIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a
      *transloco="let t"
      [routerLink]="['/app/prontuario', pet.id]"
      class="surface-card group flex flex-col rounded-2xl border p-5 transition hover:shadow-theme-md"
    >
      <div class="flex items-center gap-3">
        <app-avatar [src]="image" [name]="pet.name" size="lg" />
        <div class="min-w-0">
          <p class="flex items-center gap-1.5 font-semibold text-heading group-hover:text-brand-600">
            <app-species-icon [species]="pet.species" [size]="16" class="text-brand-500" /> {{ pet.name }}
          </p>
          <p class="truncate text-sm text-muted">{{ pet.breed }}</p>
        </div>
      </div>
      <dl class="mt-4 grid grid-cols-2 gap-3 text-sm">
        <div>
          <dt class="text-xs text-muted">{{ t('pets.age') }}</dt>
          <dd class="font-medium text-body">{{ ageLabel(t) }}</dd>
        </div>
        <div>
          <dt class="text-xs text-muted">{{ t('pets.weight') }}</dt>
          <dd class="font-medium text-body">{{ pet.weight }} kg</dd>
        </div>
        <div>
          <dt class="text-xs text-muted">{{ t('pets.tutor') }}</dt>
          <dd class="truncate font-medium text-body">{{ tutorName }}</dd>
        </div>
        <div>
          <dt class="text-xs text-muted">{{ t('pets.sex') }}</dt>
          <dd class="font-medium text-body">{{ t('pets.sexes.' + pet.sex) }}</dd>
        </div>
      </dl>
      @if (pet.allergies.length > 0) {
        <div class="mt-4 flex flex-wrap items-center gap-1.5 border-t border-themed pt-3">
          <app-icon name="alert-triangle" [size]="14" class="text-error-500" />
          @for (a of pet.allergies; track a) {
            <app-badge color="error">{{ a }}</app-badge>
          }
        </div>
      }
    </a>
  `,
})
export class PetCardComponent {
  private transloco = inject(TranslocoService);
  private lang = signal(this.transloco.getActiveLang());

  @Input({ required: true }) pet!: Pet;

  constructor() {
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }

  get image() {
    return petImage(this.pet.photoSeed);
  }
  get tutorName() {
    return tutorById(this.pet.tutorId)?.name ?? '—';
  }
  ageLabel(t: (k: string, o?: Record<string, unknown>) => string) {
    this.lang();
    return petAgeLabel(this.pet, t);
  }
}
