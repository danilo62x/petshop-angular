import { Injectable, computed, effect, signal } from '@angular/core';
import type { CartLine, Product } from '../../data/types';

const FREE_SHIPPING_THRESHOLD = 199;
const FLAT_SHIPPING = 19.9;

const STORAGE_KEY = 'ps-cart';

function load(): CartLine[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { state?: { items?: CartLine[] }; items?: CartLine[] };
      return parsed.state?.items ?? parsed.items ?? [];
    }
  } catch {}
  return [];
}

@Injectable({ providedIn: 'root' })
export class CartService {
  readonly items = signal<CartLine[]>(load());

  readonly count = computed(() => this.items().reduce((s, i) => s + i.qty, 0));
  readonly subtotal = computed(() => this.items().reduce((s, i) => s + i.price * i.qty, 0));
  readonly shipping = computed(() => {
    const sub = this.subtotal();
    if (sub === 0 || sub >= FREE_SHIPPING_THRESHOLD) return 0;
    return FLAT_SHIPPING;
  });
  readonly total = computed(() => Math.max(0, this.subtotal() + this.shipping()));

  constructor() {
    effect(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ items: this.items() }));
      } catch {}
    });
  }

  addItem(product: Product, qty = 1) {
    const existing = this.items().find((i) => i.productId === product.id);
    if (existing) {
      const next = Math.min(product.stock, existing.qty + qty);
      this.items.update((arr) => arr.map((i) => (i.productId === product.id ? { ...i, qty: next } : i)));
    } else {
      this.items.update((arr) => [
        ...arr,
        {
          productId: product.id,
          slug: product.slug,
          name: product.name,
          price: product.price,
          photoSeed: product.photoSeed,
          stock: product.stock,
          qty: Math.min(product.stock, qty),
        },
      ]);
    }
  }

  removeItem(productId: number) {
    this.items.update((arr) => arr.filter((i) => i.productId !== productId));
  }

  setQty(productId: number, qty: number) {
    this.items.update((arr) =>
      arr.map((i) => (i.productId === productId ? { ...i, qty: Math.max(1, Math.min(i.stock, qty)) } : i))
    );
  }

  increment(productId: number) {
    const item = this.items().find((i) => i.productId === productId);
    if (item) this.setQty(productId, item.qty + 1);
  }

  decrement(productId: number) {
    const item = this.items().find((i) => i.productId === productId);
    if (item) this.setQty(productId, item.qty - 1);
  }

  clear() {
    this.items.set([]);
  }
}

export const FREE_SHIPPING = FREE_SHIPPING_THRESHOLD;
