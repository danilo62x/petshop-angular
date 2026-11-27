import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { usePageTitle } from '../../core/page-title';
import { AuthService } from '../../core/services/auth.service';
import { UiService } from '../../core/services/ui.service';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { TabsComponent } from '../../components/ui/tabs.component';
import { SwitchToggleComponent } from '../../components/ui/switch-toggle.component';
import { IconComponent } from '../../components/ui/icon-base.component';

type NotifKey = 'email' | 'push' | 'reminders' | 'marketing';

@Component({
  selector: 'app-settings-page',
  standalone: true,
  imports: [FormsModule, TranslocoModule, PageHeaderComponent, TabsComponent, SwitchToggleComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('settings.title')" [subtitle]="t('settings.subtitle')" />
      <div class="surface-card rounded-2xl border p-6">
        <app-tabs [tabs]="tabItems()" [value]="tab()" (onChange)="tab.set($event)">
          @switch (tab()) {
            @case (0) {
              <form class="max-w-xl space-y-4" (ngSubmit)="saveProfile()">
                <div>
                  <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.profile.name') }}</label>
                  <input [(ngModel)]="name" name="name" [class]="inputCls" />
                </div>
                <div class="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.profile.email') }}</label>
                    <input [(ngModel)]="email" name="email" [class]="inputCls" />
                  </div>
                  <div>
                    <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.profile.phone') }}</label>
                    <input [(ngModel)]="phone" name="phone" [class]="inputCls" />
                  </div>
                </div>
                <button type="submit" class="h-10 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600">{{ t('settings.profile.save') }}</button>
              </form>
            }
            @case (1) {
              <form class="max-w-xl space-y-4" (ngSubmit)="saveBusiness()">
                <div>
                  <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.business.name') }}</label>
                  <input [(ngModel)]="business" name="business" [class]="inputCls" />
                </div>
                <div>
                  <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.business.address') }}</label>
                  <input [(ngModel)]="address" name="address" [class]="inputCls" />
                </div>
                <div class="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.business.openTime') }}</label>
                    <input type="time" [(ngModel)]="openTime" name="openTime" [class]="inputCls" />
                  </div>
                  <div>
                    <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.business.closeTime') }}</label>
                    <input type="time" [(ngModel)]="closeTime" name="closeTime" [class]="inputCls" />
                  </div>
                </div>
                <button type="submit" class="h-10 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600">{{ t('settings.business.save') }}</button>
              </form>
            }
            @case (2) {
              <div class="max-w-xl space-y-4">
                @for (key of notifKeys; track key) {
                  <div class="flex items-center justify-between rounded-xl border border-themed p-4">
                    <div>
                      <p class="text-sm font-medium text-heading">{{ t('settings.notifications.' + key) }}</p>
                      <p class="text-xs text-muted">{{ t('settings.notifications.' + key + 'Desc') }}</p>
                    </div>
                    <app-switch-toggle [checked]="notif()[key]" (changed)="setNotif(key, $event)" />
                  </div>
                }
                <button type="button" (click)="saveNotif()" class="h-10 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600">
                  <span class="flex items-center gap-2"><app-icon name="check" [size]="16" /> {{ t('common.save') }}</span>
                </button>
              </div>
            }
          }
        </app-tabs>
      </div>
    </ng-container>
  `,
})
export class SettingsPageComponent {
  private auth = inject(AuthService);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);
  private lang = signal(this.transloco.getActiveLang());

  readonly inputCls = 'focus-ring h-11 w-full rounded-lg border border-themed px-3.5 text-sm text-body surface-card';
  readonly tab = signal(0);
  readonly notifKeys: NotifKey[] = ['email', 'push', 'reminders', 'marketing'];

  name = this.auth.user()?.name ?? '';
  email = this.auth.user()?.email ?? '';
  phone = this.auth.user()?.phone ?? '';
  business = this.auth.user()?.business ?? '';
  address = 'Av. dos Animais, 1000 — São Paulo, SP';
  openTime = '08:00';
  closeTime = '19:00';

  readonly notif = signal<Record<NotifKey, boolean>>({ email: true, push: false, reminders: true, marketing: false });

  readonly tabItems = computed(() => {
    this.lang();
    const t = (k: string) => this.transloco.translate(k);
    return [
      { label: t('settings.tabs.profile'), icon: 'user' },
      { label: t('settings.tabs.business'), icon: 'store' },
      { label: t('settings.tabs.notifications'), icon: 'bell' },
    ];
  });

  constructor() {
    usePageTitle('settings.title');
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }

  setNotif(key: NotifKey, val: boolean) {
    this.notif.update((n) => ({ ...n, [key]: val }));
  }

  saveProfile() {
    this.auth.updateProfile({ name: this.name, email: this.email, phone: this.phone });
    this.ui.notifySuccess(this.transloco.translate('settings.profile.saved'));
  }
  saveBusiness() {
    this.auth.updateProfile({ business: this.business });
    this.ui.notifySuccess(this.transloco.translate('settings.business.saved'));
  }
  saveNotif() {
    this.ui.notifySuccess(this.transloco.translate('settings.notifications.saved'));
  }
}
