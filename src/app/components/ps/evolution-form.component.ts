import { ChangeDetectionStrategy, Component, Input, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { ShopService } from '../../core/services/shop.service';
import { UiService } from '../../core/services/ui.service';
import { AuthService } from '../../core/services/auth.service';
import { FormFieldComponent } from '../ui/form-field.component';
import { IconComponent } from '../ui/icon-base.component';

/**
 * Veterinary evolution form (queixa / exame / diagnóstico / prescrição + peso).
 * The draft is persisted to the shop store (localStorage) on blur so an
 * interrupted consultation isn't lost.
 */
@Component({
  selector: 'app-evolution-form',
  standalone: true,
  imports: [ReactiveFormsModule, TranslocoModule, FormFieldComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form class="space-y-4" *transloco="let t" [formGroup]="form" (ngSubmit)="submit()" (focusout)="sync()">
      <app-form-field
        name="complaint"
        control-type="textarea"
        [control]="$any(form.get('complaint'))"
        [label]="t('evolution.complaint')"
        [rows]="2"
        [placeholder]="t('evolution.complaintPlaceholder')"
        [errorText]="t('evolution.errors.complaint')"
      />
      <app-form-field
        name="exam"
        control-type="textarea"
        [control]="$any(form.get('exam'))"
        [label]="t('evolution.exam')"
        [rows]="3"
        [placeholder]="t('evolution.examPlaceholder')"
      />
      <div class="grid gap-4 sm:grid-cols-[1fr_140px]">
        <app-form-field
          name="diagnosis"
          [control]="$any(form.get('diagnosis'))"
          [label]="t('evolution.diagnosis')"
          [placeholder]="t('evolution.diagnosisPlaceholder')"
          [errorText]="t('evolution.errors.diagnosis')"
        />
        <app-form-field name="weight" type="number" [control]="$any(form.get('weight'))" [label]="t('evolution.weight')" placeholder="0.0" />
      </div>
      <app-form-field
        name="prescription"
        control-type="textarea"
        [control]="$any(form.get('prescription'))"
        [label]="t('evolution.prescription')"
        [rows]="3"
        [placeholder]="t('evolution.prescriptionPlaceholder')"
        [errorText]="t('evolution.errors.prescription')"
      />
      <div class="flex items-center justify-between border-t border-themed pt-4">
        <p class="text-xs text-muted">{{ t('evolution.draftHint') }}</p>
        <button
          type="submit"
          class="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600"
        >
          <app-icon name="check" [size]="16" /> {{ t('evolution.save') }}
        </button>
      </div>
    </form>
  `,
})
export class EvolutionFormComponent {
  private fb = inject(FormBuilder);
  private shop = inject(ShopService);
  private ui = inject(UiService);
  private auth = inject(AuthService);
  private transloco = inject(TranslocoService);

  @Input({ required: true }) set petId(v: number) {
    this._petId = v;
    const d = this.shop.getEvolutionDraft(v);
    this.form.reset({
      complaint: d.complaint,
      exam: d.exam,
      diagnosis: d.diagnosis,
      prescription: d.prescription,
      weight: d.weight,
    });
  }
  private _petId = 0;

  form = this.fb.group({
    complaint: ['', Validators.required],
    exam: [''],
    diagnosis: ['', Validators.required],
    prescription: ['', Validators.required],
    weight: [''],
  });

  sync() {
    const v = this.form.getRawValue();
    this.shop.setEvolutionDraft(this._petId, {
      complaint: v.complaint ?? '',
      exam: v.exam ?? '',
      diagnosis: v.diagnosis ?? '',
      prescription: v.prescription ?? '',
      weight: v.weight ?? '',
    });
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    this.shop.addEvolution({
      petId: this._petId,
      vet: this.auth.user()?.name ?? 'Dr(a). Veterinário(a)',
      complaint: v.complaint ?? '',
      exam: v.exam ?? '',
      diagnosis: v.diagnosis ?? '',
      prescription: v.prescription ?? '',
      weight: Number(v.weight) || 0,
    });
    this.shop.clearEvolutionDraft(this._petId);
    this.form.reset({ complaint: '', exam: '', diagnosis: '', prescription: '', weight: '' });
    this.ui.notifySuccess(this.transloco.translate('evolution.saved'));
  }
}
