import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import type { AppointmentStatus, OrderStatus } from '../../data/types';
import { BadgeComponent } from '../ui/badge.component';

type Color = 'brand' | 'success' | 'warning' | 'error' | 'gray';

const APPT_COLOR: Record<AppointmentStatus, Color> = {
  scheduled: 'brand',
  in_progress: 'warning',
  completed: 'success',
  cancelled: 'error',
};

const ORDER_COLOR: Record<OrderStatus, Color> = {
  pending: 'warning',
  paid: 'brand',
  shipped: 'brand',
  delivered: 'success',
  cancelled: 'error',
};

@Component({
  selector: 'app-appointment-status-pill',
  standalone: true,
  imports: [TranslocoModule, BadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-badge *transloco="let t" [color]="color" [dot]="true">{{ t('appointments.statuses.' + status) }}</app-badge>`,
})
export class AppointmentStatusPillComponent {
  @Input({ required: true }) status!: AppointmentStatus;
  get color(): Color {
    return APPT_COLOR[this.status];
  }
}

@Component({
  selector: 'app-order-status-pill',
  standalone: true,
  imports: [TranslocoModule, BadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-badge *transloco="let t" [color]="color" [dot]="true">{{ t('orders.statuses.' + status) }}</app-badge>`,
})
export class OrderStatusPillComponent {
  @Input({ required: true }) status!: OrderStatus;
  get color(): Color {
    return ORDER_COLOR[this.status];
  }
}
