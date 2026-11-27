import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule } from '@jsverse/transloco';
import { usePageTitle } from '../../core/page-title';
import { ShopService } from '../../core/services/shop.service';
import { bestSellers } from '../../data/query';
import { tutorImage } from '../../data/mock';
import type { ProductCategory } from '../../data/types';
import { IconComponent } from '../../components/ui/icon-base.component';
import { ProductCardComponent } from '../../components/ps/product-card.component';
import { ServiceCardComponent } from '../../components/ps/service-card.component';

const CATEGORY_ICONS: Record<ProductCategory, string> = {
  racao: 'bone',
  petiscos: 'bone',
  higiene: 'droplet',
  brinquedos: 'heart',
  acessorios: 'package',
  medicamentos: 'pill',
};

const CATEGORIES: ProductCategory[] = ['racao', 'petiscos', 'higiene', 'brinquedos', 'acessorios', 'medicamentos'];

const TESTIMONIALS = [
  { id: 1, name: 'Marina C.', pet: 'Thor', seed: 't1' },
  { id: 2, name: 'Rafael A.', pet: 'Bidu', seed: 't2' },
  { id: 3, name: 'Juliana R.', pet: 'Mel', seed: 't3' },
];

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [RouterLink, TranslocoModule, IconComponent, ProductCardComponent, ServiceCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div *transloco="let t">
      <!-- Hero -->
      <section class="relative overflow-hidden border-b border-themed">
        <div class="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24 lg:px-8">
          <div>
            <span class="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-sm font-medium text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
              <app-icon name="paw" [size]="15" /> {{ t('home.heroBadge') }}
            </span>
            <h1 class="mt-5 text-title-sm font-bold text-heading sm:text-title-md">{{ t('home.heroTitle') }}</h1>
            <p class="mt-4 max-w-lg text-lg text-muted">{{ t('home.heroSubtitle') }}</p>
            <div class="mt-8 flex flex-wrap gap-3">
              <a routerLink="/loja" class="flex h-12 items-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600">
                <app-icon name="cart" [size]="18" /> {{ t('home.heroShop') }}
              </a>
              <a routerLink="/agendar" class="flex h-12 items-center gap-2 rounded-lg border border-themed px-6 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">
                <app-icon name="calendar" [size]="18" /> {{ t('home.heroBook') }}
              </a>
            </div>
            <div class="mt-10 grid max-w-md grid-cols-3 gap-4">
              <div><p class="text-2xl font-bold text-heading">12k+</p><p class="text-sm text-muted">{{ t('home.statsPets') }}</p></div>
              <div><p class="text-2xl font-bold text-heading">4.9</p><p class="text-sm text-muted">{{ t('home.statsRating') }}</p></div>
              <div><p class="text-2xl font-bold text-heading">15+</p><p class="text-sm text-muted">{{ t('home.statsYears') }}</p></div>
            </div>
          </div>
          <div class="relative">
            <img src="https://images.unsplash.com/photo-1560807707-8cc77767d783?w=800&h=640&fit=crop&q=70&auto=format" alt="" class="aspect-[5/4] w-full rounded-3xl object-cover shadow-theme-lg" />
            <div class="surface-card absolute -bottom-5 left-5 flex items-center gap-3 rounded-2xl border p-4 shadow-theme-lg">
              <span class="flex h-11 w-11 items-center justify-center rounded-xl bg-success-50 text-success-500 dark:bg-success-500/15">
                <app-icon name="stethoscope" [size]="22" />
              </span>
              <div>
                <p class="text-sm font-semibold text-heading">{{ t('home.cardTitle') }}</p>
                <p class="text-xs text-muted">{{ t('home.cardDesc') }}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Categories -->
      <section class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div class="mb-8 text-center">
          <h2 class="text-2xl font-bold text-heading sm:text-3xl">{{ t('home.categoriesTitle') }}</h2>
          <p class="mt-2 text-muted">{{ t('home.categoriesSubtitle') }}</p>
        </div>
        <div class="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          @for (c of categories; track c) {
            <a [routerLink]="['/loja']" [queryParams]="{ categoria: c }" class="surface-card flex flex-col items-center gap-3 rounded-2xl border p-5 text-center transition hover:border-brand-300 hover:shadow-theme-md">
              <span class="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                <app-icon [name]="categoryIcons[c]" [size]="24" />
              </span>
              <span class="text-sm font-medium text-heading">{{ t('categories.' + c) }}</span>
            </a>
          }
        </div>
      </section>

      <!-- Featured products -->
      <section class="border-y border-themed surface-card">
        <div class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div class="mb-8 flex items-end justify-between">
            <div>
              <h2 class="text-2xl font-bold text-heading sm:text-3xl">{{ t('home.featuredTitle') }}</h2>
              <p class="mt-2 text-muted">{{ t('home.featuredSubtitle') }}</p>
            </div>
            <a routerLink="/loja" class="hidden text-sm font-medium text-brand-600 hover:text-brand-700 sm:block">{{ t('common.viewAll') }}</a>
          </div>
          <div class="grid grid-cols-2 gap-5 lg:grid-cols-4">
            @for (p of featured(); track p.id) {
              <app-product-card [product]="p" />
            }
          </div>
        </div>
      </section>

      <!-- Services -->
      <section class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div class="mb-8 text-center">
          <h2 class="text-2xl font-bold text-heading sm:text-3xl">{{ t('home.servicesTitle') }}</h2>
          <p class="mt-2 text-muted">{{ t('home.servicesSubtitle') }}</p>
        </div>
        <div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          @for (s of services(); track s.id) {
            <app-service-card [service]="s" />
          }
        </div>
      </section>

      <!-- Testimonials -->
      <section class="border-t border-themed surface-card">
        <div class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div class="mb-8 text-center">
            <h2 class="text-2xl font-bold text-heading sm:text-3xl">{{ t('home.testimonialsTitle') }}</h2>
          </div>
          <div class="grid gap-6 lg:grid-cols-3">
            @for (tm of testimonials; track tm.id) {
              <div class="surface-card rounded-2xl border p-6">
                <div class="flex items-center gap-1 text-warning-500">
                  @for (i of [0,1,2,3,4]; track i) {
                    <app-icon name="star" [size]="16" class="text-warning-500" />
                  }
                </div>
                <p class="mt-4 text-sm text-body">{{ t('home.testimonial' + tm.id) }}</p>
                <div class="mt-5 flex items-center gap-3">
                  <img [src]="tmPhoto(tm.seed)" alt="" class="h-10 w-10 rounded-full object-cover" />
                  <div>
                    <p class="text-sm font-semibold text-heading">{{ tm.name }}</p>
                    <p class="text-xs text-muted">{{ t('home.tutorOf', { pet: tm.pet }) }}</p>
                  </div>
                </div>
              </div>
            }
          </div>
        </div>
      </section>

      <!-- CTA -->
      <section class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div class="overflow-hidden rounded-3xl bg-brand-500 px-8 py-12 text-center text-white sm:px-12">
          <h2 class="text-2xl font-bold sm:text-3xl">{{ t('home.ctaTitle') }}</h2>
          <p class="mx-auto mt-3 max-w-xl text-brand-100">{{ t('home.ctaSubtitle') }}</p>
          <div class="mt-8 flex flex-wrap justify-center gap-3">
            <a routerLink="/agendar" class="flex h-12 items-center gap-2 rounded-lg bg-white px-6 text-sm font-medium text-brand-600 transition hover:bg-brand-50">
              <app-icon name="calendar" [size]="18" /> {{ t('home.ctaBook') }}
            </a>
            <a routerLink="/loja" class="flex h-12 items-center gap-2 rounded-lg border border-white/40 px-6 text-sm font-medium text-white transition hover:bg-white/10">
              <app-icon name="cart" [size]="18" /> {{ t('home.ctaShop') }}
            </a>
          </div>
        </div>
      </section>
    </div>
  `,
})
export class HomePageComponent {
  private shop = inject(ShopService);

  readonly categories = CATEGORIES;
  readonly categoryIcons = CATEGORY_ICONS;
  readonly testimonials = TESTIMONIALS;

  readonly featured = computed(() => bestSellers(this.shop.products(), 4));
  readonly services = computed(() => this.shop.services().slice(0, 4));
  readonly tmPhoto = (seed: string) => tutorImage(seed, 80);

  constructor() {
    usePageTitle();
  }
}
