import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import type { Species } from '../../data/types';
import { IconComponent } from '../ui/icon-base.component';

const ICON: Record<Species, string> = {
  dog: 'dog',
  cat: 'cat',
  other: 'paw',
};

/** Small species glyph (dog / cat / paw for "other"). */
@Component({
  selector: 'app-species-icon',
  standalone: true,
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-icon [name]="iconName" [size]="size" [class]="class" />`,
})
export class SpeciesIconComponent {
  @Input({ required: true }) species!: Species;
  @Input() size: number | string = 16;
  @Input() class = '';

  get iconName() {
    return ICON[this.species];
  }
}
