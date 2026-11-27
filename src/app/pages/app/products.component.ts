import { ChangeDetectionStrategy, Component, computed, inject, signal, viewChild, TemplateRef } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { usePageTitle } from '../../core/page-title';
import { ShopService } from '../../core/services/shop.service';
import { UiService } from '../../core/services/ui.service';
import { productImage } from '../../data/mock';
import { formatCurrency } from '../../lib/format';
import type { Product, ProductCategory, Species } from '../../data/types';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { DataTableComponent, DataColumn } from '../../components/ui/data-table.component';
import { ModalComponent } from '../../components/ui/modal.component';
import { IconComponent } from '../../components/ui/icon-base.component';
import { FormFieldComponent } from '../../components/ui/form-field.component';
import { StockBadgeComponent } from '../../components/ps/stock-badge.component';

const CATEGORIES: ProductCategory[] = ['racao', 'petiscos', 'higiene', 'brinquedos', 'acessorios', 'medicamentos'];
const SPECIES: (Species | 'all')[] = ['all', 'dog', 'cat', 'other'];

@Component({
  selector: 'app-products-page',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslocoModule,
    PageHeaderComponent,
    DataTableComponent,
    ModalComponent,
    IconComponent,
    FormFieldComponent,
    StockBadgeComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('products.title')" [subtitle]="t('products.subtitle')" [hasAction]="true">
        <button type="button" (click)="openNew()" class="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600">
          <app-icon name="plus" [size]="16" /> {{ t('products.new') }}
        </button>
      </app-page-header>

      <app-data-table [columns]="columns()" [data]="shop.products()" [pageSize]="10" />

      <ng-template #productCell let-p>
        <div class="flex items-center gap-3">
          <img [src]="img(p.photoSeed)" alt="" class="h-10 w-10 rounded-lg object-cover" />
          <div>
            <p class="font-medium text-heading">{{ p.name }}</p>
            <p class="text-xs text-muted">{{ p.brand }}</p>
          </div>
        </div>
      </ng-template>
      <ng-template #categoryCell let-p>{{ t('categories.' + p.category) }}</ng-template>
      <ng-template #priceCell let-p>{{ money(p.price) }}</ng-template>
      <ng-template #stockCell let-p>
        <div class="flex items-center gap-2">
          <button type="button" (click)="shop.adjustStock(p.id, -1)" class="flex h-6 w-6 items-center justify-center rounded border border-themed text-muted hover:text-heading" aria-label="-"><app-icon name="minus" [size]="12" /></button>
          <span class="w-8 text-center font-medium text-heading">{{ p.stock }}</span>
          <button type="button" (click)="shop.adjustStock(p.id, 1)" class="flex h-6 w-6 items-center justify-center rounded border border-themed text-muted hover:text-heading" aria-label="+"><app-icon name="plus" [size]="12" /></button>
        </div>
      </ng-template>
      <ng-template #statusCell let-p><app-stock-badge [product]="p" /></ng-template>
      <ng-template #actionsCell let-p>
        <button type="button" (click)="openEdit(p)" class="flex items-center gap-1.5 rounded-lg border border-themed px-2.5 py-1.5 text-xs font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">
          <app-icon name="edit" [size]="13" /> {{ t('common.edit') }}
        </button>
      </ng-template>

      <app-modal [open]="modalOpen()" (closed)="modalOpen.set(false)" [title]="editing() ? t('products.editTitle') : t('products.newTitle')" size="lg">
        <form class="space-y-4" [formGroup]="form" (ngSubmit)="submit()">
          <div class="grid gap-4 sm:grid-cols-2">
            <app-form-field name="name" [control]="$any(form.get('name'))" [label]="t('products.fields.name')" [errorText]="t('products.errors.name')" />
            <app-form-field name="brand" [control]="$any(form.get('brand'))" [label]="t('products.fields.brand')" [errorText]="t('products.errors.brand')" />
          </div>
          <div class="grid gap-4 sm:grid-cols-2">
            <app-form-field name="category" control-type="select" [control]="$any(form.get('category'))" [label]="t('products.fields.category')">
              @for (c of categories; track c) { <option [value]="c">{{ t('categories.' + c) }}</option> }
            </app-form-field>
            <app-form-field name="species" control-type="select" [control]="$any(form.get('species'))" [label]="t('products.fields.species')">
              @for (s of speciesList; track s) { <option [value]="s">{{ s === 'all' ? t('species.all') : t('species.' + s) }}</option> }
            </app-form-field>
          </div>
          <div class="grid gap-4 sm:grid-cols-3">
            <app-form-field name="price" type="number" [control]="$any(form.get('price'))" [label]="t('products.fields.price')" [errorText]="t('products.errors.price')" />
            <app-form-field name="stock" type="number" [control]="$any(form.get('stock'))" [label]="t('products.fields.stock')" [errorText]="t('products.errors.stock')" />
            <app-form-field name="reorderLevel" type="number" [control]="$any(form.get('reorderLevel'))" [label]="t('products.fields.reorderLevel')" />
          </div>
          <app-form-field name="description" control-type="textarea" [rows]="3" [control]="$any(form.get('description'))" [label]="t('products.fields.description')" />
          <div class="flex justify-end gap-2 border-t border-themed pt-4">
            <button type="button" (click)="modalOpen.set(false)" class="h-10 rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">{{ t('common.cancel') }}</button>
            <button type="submit" class="h-10 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600">{{ t('common.save') }}</button>
          </div>
        </form>
      </app-modal>
    </ng-container>
  `,
})
export class ProductsPageComponent {
  shop = inject(ShopService);
  private ui = inject(UiService);
  private fb = inject(FormBuilder);
  private transloco = inject(TranslocoService);
  private lang = signal(this.transloco.getActiveLang());

  readonly categories = CATEGORIES;
  readonly speciesList = SPECIES;
  readonly modalOpen = signal(false);
  readonly editing = signal<Product | null>(null);

  private productCell = viewChild<TemplateRef<{ $implicit: Product }>>('productCell');
  private categoryCell = viewChild<TemplateRef<{ $implicit: Product }>>('categoryCell');
  private priceCell = viewChild<TemplateRef<{ $implicit: Product }>>('priceCell');
  private stockCell = viewChild<TemplateRef<{ $implicit: Product }>>('stockCell');
  private statusCell = viewChild<TemplateRef<{ $implicit: Product }>>('statusCell');
  private actionsCell = viewChild<TemplateRef<{ $implicit: Product }>>('actionsCell');

  form = this.fb.group({
    name: ['', Validators.required],
    brand: ['', Validators.required],
    category: ['racao'],
    species: ['all'],
    price: [0, [Validators.required, Validators.min(0.01)]],
    stock: [0, [Validators.required, Validators.min(0)]],
    reorderLevel: [10],
    description: [''],
  });

  readonly columns = computed<DataColumn<Product>[]>(() => {
    this.lang();
    const t = (k: string) => this.transloco.translate(k);
    return [
      { key: 'name', header: t('products.columns.product'), cell: this.productCell() },
      { key: 'category', header: t('products.columns.category'), cell: this.categoryCell() },
      { key: 'price', header: t('products.columns.price'), cell: this.priceCell() },
      { key: 'stock', header: t('products.columns.stock'), cell: this.stockCell() },
      { key: 'status', header: t('products.columns.status'), sortable: false, cell: this.statusCell() },
      { key: 'actions', header: t('products.columns.actions'), sortable: false, cell: this.actionsCell() },
    ];
  });

  img = productImage;

  constructor() {
    usePageTitle('products.title');
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }

  money(v: number) {
    this.lang();
    return formatCurrency(v, this.transloco.getActiveLang());
  }

  openNew() {
    this.editing.set(null);
    this.form.reset({ name: '', brand: '', category: 'racao', species: 'all', price: 0, stock: 0, reorderLevel: 10, description: '' });
    this.modalOpen.set(true);
  }
  openEdit(p: Product) {
    this.editing.set(p);
    this.form.reset({
      name: p.name,
      brand: p.brand,
      category: p.category,
      species: p.species,
      price: p.price,
      stock: p.stock,
      reorderLevel: p.reorderLevel,
      description: p.description,
    });
    this.modalOpen.set(true);
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const patch = {
      name: v.name ?? '',
      brand: v.brand ?? '',
      category: (v.category ?? 'racao') as ProductCategory,
      species: (v.species ?? 'all') as Species | 'all',
      price: Number(v.price),
      stock: Number(v.stock),
      reorderLevel: Number(v.reorderLevel),
      description: v.description ?? '',
    };
    const ed = this.editing();
    if (ed) {
      this.shop.updateProduct(ed.id, patch);
      this.ui.notifySuccess(this.transloco.translate('products.updated'));
    } else {
      this.shop.addProduct({ ...patch, rating: 4.5, photoSeed: '' });
      this.ui.notifySuccess(this.transloco.translate('products.created'));
    }
    this.modalOpen.set(false);
  }
}
