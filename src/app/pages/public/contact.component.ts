import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { usePageTitle } from '../../core/page-title';
import { UiService } from '../../core/services/ui.service';
import { FormFieldComponent } from '../../components/ui/form-field.component';
import { IconComponent } from '../../components/ui/icon-base.component';

const INFO = [
  { icon: 'map-pin', label: 'contact.address', value: 'contact.addressValue' },
  { icon: 'phone', label: 'contact.phone', value: 'contact.phoneValue' },
  { icon: 'mail', label: 'contact.email', value: 'contact.emailValue' },
  { icon: 'clock', label: 'contact.hours', value: 'contact.hoursValue' },
];

@Component({
  selector: 'app-contact-page',
  standalone: true,
  imports: [ReactiveFormsModule, TranslocoModule, FormFieldComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8" *transloco="let t">
      <div class="mb-10 text-center">
        <h1 class="text-2xl font-bold text-heading sm:text-3xl">{{ t('contact.title') }}</h1>
        <p class="mt-2 text-muted">{{ t('contact.subtitle') }}</p>
      </div>

      <div class="grid gap-8 lg:grid-cols-2">
        <div class="surface-card rounded-2xl border p-6 md:p-8">
          <h2 class="text-lg font-semibold text-heading">{{ t('contact.formTitle') }}</h2>
          <form class="mt-5 space-y-4" [formGroup]="form" (ngSubmit)="submit()">
            <app-form-field name="name" [control]="$any(form.get('name'))" [label]="t('contact.name')" placeholder="Marina Costa" [errorText]="t('contact.errors.name')" />
            <app-form-field name="email" type="email" [control]="$any(form.get('email'))" [label]="t('contact.email')" placeholder="marina@email.com" [errorText]="t('contact.errors.email')" />
            <app-form-field name="message" control-type="textarea" [rows]="5" [control]="$any(form.get('message'))" [label]="t('contact.message')" [errorText]="t('contact.errors.message')" />
            <button type="submit" class="flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600">
              <app-icon name="mail" [size]="16" /> {{ t('contact.send') }}
            </button>
          </form>
        </div>

        <div class="space-y-4">
          <div class="surface-card rounded-2xl border p-6">
            <h2 class="text-lg font-semibold text-heading">{{ t('contact.infoTitle') }}</h2>
            <ul class="mt-5 space-y-4">
              @for (i of info; track i.label) {
                <li class="flex items-start gap-3">
                  <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                    <app-icon [name]="i.icon" [size]="18" />
                  </span>
                  <div>
                    <p class="text-sm font-medium text-heading">{{ t(i.label) }}</p>
                    <p class="text-sm text-muted">{{ t(i.value) }}</p>
                  </div>
                </li>
              }
            </ul>
          </div>
          <div class="overflow-hidden rounded-2xl border border-themed">
            <img src="https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=800&h=360&fit=crop&q=70&auto=format" alt="" class="aspect-[2/1] w-full object-cover" />
          </div>
        </div>
      </div>
    </div>
  `,
})
export class ContactPageComponent {
  private fb = inject(FormBuilder);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);

  info = INFO;

  form = this.fb.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    message: ['', Validators.required],
  });

  constructor() {
    usePageTitle('contact.title');
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.ui.notifySuccess(this.transloco.translate('contact.success'));
    this.form.reset({ name: '', email: '', message: '' });
  }
}
