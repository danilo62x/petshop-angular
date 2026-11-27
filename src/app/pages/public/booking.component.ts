import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { usePageTitle } from '../../core/page-title';
import { ShopService } from '../../core/services/shop.service';
import { UiService } from '../../core/services/ui.service';
import { petImage, tutorById } from '../../data/mock';
import { formatCurrency, formatDate, petAgeYears } from '../../lib/format';
import { IconComponent } from '../../components/ui/icon-base.component';
import { AvatarComponent } from '../../components/ui/avatar.component';
import { SpeciesIconComponent } from '../../components/ps/species-icon.component';

const STEP_KEYS = ['booking.steps.service', 'booking.steps.pet', 'booking.steps.datetime', 'booking.steps.confirm'];
const SLOTS = ['09:00', '09:40', '10:20', '11:00', '13:00', '13:40', '14:20', '15:00', '15:40', '16:20', '17:00'];

@Component({
  selector: 'app-booking-page',
  standalone: true,
  imports: [RouterLink, FormsModule, TranslocoModule, IconComponent, AvatarComponent, SpeciesIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8" *transloco="let t">
      <div class="mb-8 text-center">
        <h1 class="text-2xl font-bold text-heading sm:text-3xl">{{ t('booking.title') }}</h1>
        <p class="mt-2 text-muted">{{ t('booking.subtitle') }}</p>
      </div>

      @if (step() < 3) {
        <div class="mb-8 flex items-center justify-center gap-2 sm:gap-4">
          @for (k of stepKeys.slice(0, 3); track k; let i = $index) {
            <button type="button" (click)="i < step() && setStep(i)" class="flex items-center gap-2">
              <span [class]="'flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold transition ' + (i <= step() ? 'bg-brand-500 text-white' : 'border border-themed text-muted')">{{ i + 1 }}</span>
              <span [class]="'hidden text-sm font-medium sm:block ' + (i <= step() ? 'text-heading' : 'text-muted')">{{ t(k) }}</span>
              @if (i < 2) { <span class="hidden h-px w-8 bg-gray-200 dark:bg-gray-700 sm:block"></span> }
            </button>
          }
        </div>
      }

      <div class="grid gap-8 lg:grid-cols-[1fr_320px]">
        <div class="min-w-0">
          @switch (step()) {
            @case (0) {
              <div>
                <h2 class="mb-5 text-lg font-semibold text-heading">{{ t('booking.chooseService') }}</h2>
                <div class="grid gap-4 sm:grid-cols-2">
                  @for (s of shop.services(); track s.id) {
                    <button
                      type="button"
                      (click)="serviceId.set(s.id); next()"
                      [class]="'surface-card flex items-center gap-4 rounded-2xl border p-4 text-left transition hover:border-brand-300 ' + (serviceId() === s.id ? 'border-brand-500 ring-1 ring-brand-500' : '')"
                    >
                      <span class="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                        <app-icon [name]="s.icon" [size]="26" />
                      </span>
                      <div class="min-w-0 flex-1">
                        <p class="truncate font-semibold text-heading">{{ s.name }}</p>
                        <p class="mt-0.5 flex items-center gap-1.5 text-xs text-muted"><app-icon name="clock" [size]="13" /> {{ s.duration }} {{ t('common.minutes') }}</p>
                        <p class="mt-1 text-sm font-semibold text-brand-600 dark:text-brand-400">{{ money(s.price) }}</p>
                      </div>
                    </button>
                  }
                </div>
              </div>
            }
            @case (1) {
              <div>
                <h2 class="mb-5 text-lg font-semibold text-heading">{{ t('booking.choosePet') }}</h2>
                <div class="grid gap-4 sm:grid-cols-2">
                  @for (p of shop.pets(); track p.id) {
                    <button
                      type="button"
                      (click)="petId.set(p.id); next()"
                      [class]="'surface-card flex items-center gap-3 rounded-2xl border p-4 text-left transition hover:border-brand-300 ' + (petId() === p.id ? 'border-brand-500 ring-1 ring-brand-500' : '')"
                    >
                      <app-avatar [src]="petImg(p.photoSeed)" [name]="p.name" size="md" />
                      <div class="min-w-0">
                        <p class="flex items-center gap-1.5 truncate font-semibold text-heading">
                          <app-species-icon [species]="p.species" [size]="14" class="text-brand-500" /> {{ p.name }}
                        </p>
                        <p class="truncate text-xs text-muted">{{ p.breed }} · {{ t('pets.ageYears', { count: petAge(p.birthdate) }) }}</p>
                        <p class="truncate text-xs text-muted">{{ tutorName(p.tutorId) }}</p>
                      </div>
                    </button>
                  }
                </div>
              </div>
            }
            @case (2) {
              <div class="grid gap-6 md:grid-cols-2">
                <div class="surface-card rounded-2xl border p-5">
                  <h2 class="mb-4 text-lg font-semibold text-heading">{{ t('booking.chooseDate') }}</h2>
                  <input
                    type="date"
                    [min]="todayStr"
                    [ngModel]="date()"
                    (ngModelChange)="setDate($event)"
                    class="focus-ring h-11 w-full rounded-lg border border-themed px-3.5 text-sm text-body surface-card"
                  />
                </div>
                <div class="surface-card rounded-2xl border p-5">
                  <h2 class="mb-4 text-lg font-semibold text-heading">{{ t('booking.chooseTime') }}</h2>
                  @if (date()) {
                    <div class="grid grid-cols-3 gap-2">
                      @for (s of slots; track s) {
                        <button
                          type="button"
                          (click)="time.set(s)"
                          [class]="'rounded-lg border py-2 text-sm font-medium transition ' + (time() === s ? 'border-brand-500 bg-brand-500 text-white' : 'border-themed text-body hover:border-brand-300')"
                        >{{ s }}</button>
                      }
                    </div>
                  } @else {
                    <p class="py-10 text-center text-sm text-muted">{{ t('booking.selectDateFirst') }}</p>
                  }
                </div>
              </div>
            }
            @case (3) {
              <div class="surface-card mx-auto max-w-lg rounded-2xl border p-8 text-center">
                <span class="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-success-50 text-success-500 dark:bg-success-500/15">
                  <app-icon name="check-circle" [size]="32" />
                </span>
                <h2 class="mt-5 text-xl font-bold text-heading">{{ t('booking.successTitle') }}</h2>
                <p class="mt-2 text-sm text-muted">{{ t('booking.successDesc') }}</p>
                <div class="mt-6 rounded-xl border border-themed p-4 text-left text-sm">
                  <div class="flex items-center justify-between gap-3"><dt class="text-muted">{{ t('booking.summaryService') }}</dt><dd class="text-right font-medium text-heading">{{ service()?.name || '—' }}</dd></div>
                  <div class="mt-2 flex items-center justify-between gap-3"><dt class="text-muted">{{ t('booking.summaryPet') }}</dt><dd class="text-right font-medium text-heading">{{ pet()?.name || '—' }}</dd></div>
                  <div class="mt-2 flex items-center justify-between gap-3"><dt class="text-muted">{{ t('booking.summaryDate') }}</dt><dd class="text-right font-medium text-heading">{{ date() ? dateFmt(date()!) : '—' }}</dd></div>
                  <div class="mt-2 flex items-center justify-between gap-3"><dt class="text-muted">{{ t('booking.summaryTime') }}</dt><dd class="text-right font-medium text-heading">{{ time() || '—' }}</dd></div>
                </div>
                <div class="mt-6 flex flex-col gap-3 sm:flex-row">
                  <a routerLink="/loja" class="flex h-11 flex-1 items-center justify-center rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600">{{ t('booking.goShop') }}</a>
                  <button type="button" (click)="resetBooking()" class="flex h-11 flex-1 items-center justify-center rounded-lg border border-themed text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">{{ t('booking.bookAnother') }}</button>
                </div>
              </div>
            }
          }

          @if (step() < 3) {
            <div class="mt-8 flex items-center justify-between">
              <button type="button" (click)="back()" [disabled]="step() === 0" class="flex h-11 items-center gap-2 rounded-lg border border-themed px-5 text-sm font-medium text-body transition hover:bg-gray-50 disabled:opacity-40 dark:hover:bg-gray-800">
                <app-icon name="arrow-left" [size]="16" /> {{ t('common.back') }}
              </button>
              @if (step() === 2) {
                <button type="button" (click)="handleConfirm()" [disabled]="!canNext()" class="flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-40">
                  <app-icon name="check" [size]="16" /> {{ t('booking.confirmButton') }}
                </button>
              } @else {
                <button type="button" (click)="next()" [disabled]="!canNext()" class="flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-40">
                  {{ t('common.continue') }} <app-icon name="arrow-right" [size]="16" />
                </button>
              }
            </div>
          }
        </div>

        @if (step() < 3) {
          <aside class="lg:sticky lg:top-24 lg:h-fit">
            <div class="surface-card rounded-2xl border p-5">
              <h3 class="text-base font-semibold text-heading">{{ t('booking.summary') }}</h3>
              <dl class="mt-4 space-y-3 text-sm">
                <div class="flex items-center justify-between gap-3"><dt class="text-muted">{{ t('booking.summaryService') }}</dt><dd class="text-right font-medium text-heading">{{ service()?.name || '—' }}</dd></div>
                <div class="flex items-center justify-between gap-3"><dt class="text-muted">{{ t('booking.summaryPet') }}</dt><dd class="text-right font-medium text-heading">{{ pet()?.name || '—' }}</dd></div>
                <div class="flex items-center justify-between gap-3"><dt class="text-muted">{{ t('booking.summaryDate') }}</dt><dd class="text-right font-medium text-heading">{{ date() ? dateFmt(date()!) : '—' }}</dd></div>
                <div class="flex items-center justify-between gap-3"><dt class="text-muted">{{ t('booking.summaryTime') }}</dt><dd class="text-right font-medium text-heading">{{ time() || '—' }}</dd></div>
                @if (service()) {
                  <div class="flex items-center justify-between gap-3"><dt class="text-muted">{{ t('booking.summaryDuration') }}</dt><dd class="text-right font-medium text-heading">{{ service()!.duration }} {{ t('common.minutes') }}</dd></div>
                }
              </dl>
              @if (service()) {
                <div class="mt-4 flex items-center justify-between border-t border-themed pt-4">
                  <span class="text-sm font-medium text-heading">{{ t('booking.summaryTotal') }}</span>
                  <span class="text-lg font-bold text-brand-600 dark:text-brand-400">{{ money(service()!.price) }}</span>
                </div>
              }
            </div>
          </aside>
        }
      </div>
    </div>
  `,
})
export class BookingPageComponent {
  shop = inject(ShopService);
  private ui = inject(UiService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private transloco = inject(TranslocoService);
  private lang = signal(this.transloco.getActiveLang());

  readonly stepKeys = STEP_KEYS;
  readonly slots = SLOTS;
  readonly todayStr = new Date().toISOString().slice(0, 10);

  readonly step = signal(0);
  readonly serviceId = signal<number | null>(null);
  readonly petId = signal<number | null>(null);
  readonly date = signal<string | null>(null);
  readonly time = signal<string | null>(null);

  readonly service = computed(() => this.shop.services().find((s) => s.id === this.serviceId()) ?? null);
  readonly pet = computed(() => this.shop.pets().find((p) => p.id === this.petId()) ?? null);
  readonly canNext = computed(() => {
    const s = this.step();
    if (s === 0) return this.serviceId() != null;
    if (s === 1) return this.petId() != null;
    if (s === 2) return this.date() != null && this.time() != null;
    return true;
  });

  petImg = petImage;
  petAge = petAgeYears;

  constructor() {
    usePageTitle('booking.title');
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
    const slug = this.route.snapshot.queryParamMap.get('servico');
    if (slug) {
      const svc = this.shop.services().find((s) => s.slug === slug);
      if (svc) {
        this.serviceId.set(svc.id);
        this.step.set(1);
      }
    }
  }

  setStep(s: number) {
    this.step.set(s);
  }
  next() {
    this.step.update((s) => Math.min(4, s + 1));
  }
  back() {
    this.step.update((s) => Math.max(0, s - 1));
  }
  setDate(d: string) {
    this.date.set(d);
    this.time.set(null);
  }
  tutorName(id: number) {
    return tutorById(id)?.name ?? '';
  }
  money(v: number) {
    this.lang();
    return formatCurrency(v, this.transloco.getActiveLang());
  }
  dateFmt(d: string) {
    this.lang();
    return formatDate(d, this.transloco.getActiveLang());
  }

  handleConfirm() {
    const service = this.service();
    const pet = this.pet();
    const date = this.date();
    const time = this.time();
    if (!service || !pet || !date || !time) return;
    const [h, m] = time.split(':').map(Number);
    const dt = new Date(date);
    dt.setHours(h, m, 0, 0);
    this.shop.bookAppointment({
      serviceId: service.id,
      petId: pet.id,
      tutorId: pet.tutorId,
      datetime: dt.toISOString(),
      duration: service.duration,
      price: service.price,
      status: 'scheduled',
      notes: '',
    });
    this.ui.notifySuccess(this.transloco.translate('booking.created'));
    this.next();
  }

  resetBooking() {
    this.step.set(0);
    this.serviceId.set(null);
    this.petId.set(null);
    this.date.set(null);
    this.time.set(null);
    this.router.navigate(['/agendar']);
  }
}
