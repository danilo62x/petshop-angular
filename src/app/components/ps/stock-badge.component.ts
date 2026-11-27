import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import type { Product } from '../../data/types';
import { BadgeComponent } from '../ui/badge.component';

/** Stock status pill: out / low / in-stock. */
@Component({
  selector: 'app-stock-badge',
  standalone: true,
  imports: [TranslocoModule, BadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      @if (product.stock === 0) {
        <app-badge color="error" [dot]="true">{{ t('stock.out') }}</app-badge>
      } @else if (product.stock <= product.reorderLevel) {
        <app-badge color="warning" [dot]="true">{{ t('stock.low', { count: product.stock }) }}</app-badge>
      } @else {
        <app-badge color="success" [dot]="true">{{ t('stock.in', { count: product.stock }) }}</app-badge>
      }
    </ng-container>
  `,
})
export class StockBadgeComponent {
  @Input({ required: true }) product!: Pick<Product, 'stock' | 'reorderLevel'>;
}
