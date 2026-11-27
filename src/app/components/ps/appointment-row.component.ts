import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import type { Appointment } from '../../data/types';
import { petById, petImage, serviceById, tutorById } from '../../data/mock';
import { formatTime } from '../../lib/format';
import { ShopService } from '../../core/services/shop.service';
import { AvatarComponent } from '../ui/avatar.component';
import { IconComponent } from '../ui/icon-base.component';
import { SpeciesIconComponent } from './species-icon.component';
import { AppointmentStatusPillComponent } from './status-pill.component';

@Component({
  selector: 'app-appointment-row',
  standalone: true,
  imports: [RouterLink, TranslocoModule, AvatarComponent, IconComponent, SpeciesIconComponent, AppointmentStatusPillComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col gap-3 rounded-xl border border-themed p-4 sm:flex-row sm:items-center" *transloco="let t">
      <div class="flex w-20 shrink-0 flex-col items-center justify-center rounded-lg bg-brand-50 py-2 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
        <span class="text-base font-bold">{{ time() }}</span>
      </div>

      <div class="flex min-w-0 flex-1 items-center gap-3">
        <app-avatar [src]="petPhoto" [name]="pet?.name" size="sm" />
        <div class="min-w-0">
          <p class="flex items-center gap-1.5 truncate font-medium text-heading">
            @if (pet) { <app-species-icon [species]="pet.species" [size]="14" class="text-brand-500" /> }
            {{ pet?.name ?? '—' }}
          </p>
          <p class="truncate text-xs text-muted">{{ service?.name }}</p>
          <p class="mt-0.5 truncate text-xs text-muted">{{ tutor?.name }}</p>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <app-appointment-status-pill [status]="appointment.status" />
        @if (pet) {
          <a
            [routerLink]="['/app/prontuario', pet.id]"
            class="flex h-9 items-center gap-1.5 rounded-lg border border-themed px-3 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          >
            <app-icon name="clipboard" [size]="15" /> {{ t('agenda.record') }}
          </a>
        }
        @if (startable) {
          <button
            type="button"
            (click)="onStart.emit(appointment)"
            class="flex h-9 items-center gap-1.5 rounded-lg bg-brand-500 px-3 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            <app-icon [name]="appointment.status === 'in_progress' ? 'check' : 'play'" [size]="14" />
            {{ appointment.status === 'in_progress' ? t('agenda.complete') : t('agenda.start') }}
          </button>
        }
      </div>
    </div>
  `,
})
export class AppointmentRowComponent {
  private transloco = inject(TranslocoService);
  private shop = inject(ShopService);
  private lang = signal(this.transloco.getActiveLang());

  @Input({ required: true }) appointment!: Appointment;
  @Output() onStart = new EventEmitter<Appointment>();

  constructor() {
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }

  get pet() {
    return this.shop.pets().find((p) => p.id === this.appointment.petId) ?? petById(this.appointment.petId);
  }
  get petPhoto() {
    const p = this.pet;
    return p ? petImage(p.photoSeed) : undefined;
  }
  get tutor() {
    return tutorById(this.appointment.tutorId);
  }
  get service() {
    return serviceById(this.appointment.serviceId);
  }
  get startable() {
    return this.appointment.status === 'scheduled' || this.appointment.status === 'in_progress';
  }
  time() {
    this.lang();
    return formatTime(this.appointment.datetime, this.transloco.getActiveLang());
  }
}
