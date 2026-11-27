import { Injectable, effect, signal } from '@angular/core';
import {
  APPOINTMENTS,
  MEDICAL_RECORDS,
  ORDERS,
  PETS,
  PRODUCTS,
  SERVICES,
  TUTORS,
  VACCINES,
} from '../../data/mock';
import type {
  Appointment,
  AppointmentStatus,
  CartLine,
  MedicalRecord,
  Order,
  OrderItem,
  Pet,
  Product,
  ProductCategory,
  Service,
  Species,
  Tutor,
  Vaccine,
} from '../../data/types';

/** Draft of an in-progress clinical evolution, persisted per pet. */
export interface EvolutionDraft {
  complaint: string;
  exam: string;
  diagnosis: string;
  prescription: string;
  weight: string;
}

const EMPTY_DRAFT: EvolutionDraft = { complaint: '', exam: '', diagnosis: '', prescription: '', weight: '' };

/** Persisted product-list filters. */
export interface ProductFilterState {
  category: ProductCategory | 'all';
  species: Species | 'all';
  search: string;
}

const STORAGE_KEY = 'ps-shop';

interface Persisted {
  products: Product[];
  orders: Order[];
  appointments: Appointment[];
  records: MedicalRecord[];
  vaccines: Vaccine[];
  pets: Pet[];
  productFilters: ProductFilterState;
  evolutionDrafts: Record<number, EvolutionDraft>;
}

function defaults(): Persisted {
  return {
    products: PRODUCTS,
    orders: ORDERS,
    appointments: APPOINTMENTS,
    records: MEDICAL_RECORDS,
    vaccines: VACCINES,
    pets: PETS,
    productFilters: { category: 'all', species: 'all', search: '' },
    evolutionDrafts: {},
  };
}

function load(): Persisted {
  const fallback = defaults();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { state?: Partial<Persisted> } & Partial<Persisted>;
      const s = parsed.state ?? parsed;
      return { ...fallback, ...s };
    }
  } catch {}
  return fallback;
}

let seq = 9000;
const nextId = () => ++seq;

function slugify(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

@Injectable({ providedIn: 'root' })
export class ShopService {
  private initial = load();

  // Static reference data
  readonly services = signal<Service[]>(SERVICES);
  readonly tutors = signal<Tutor[]>(TUTORS);

  // Persisted mutable data
  readonly products = signal<Product[]>(this.initial.products);
  readonly orders = signal<Order[]>(this.initial.orders);
  readonly appointments = signal<Appointment[]>(this.initial.appointments);
  readonly records = signal<MedicalRecord[]>(this.initial.records);
  readonly vaccines = signal<Vaccine[]>(this.initial.vaccines);
  readonly pets = signal<Pet[]>(this.initial.pets);

  // Persisted UI state
  readonly productFilters = signal<ProductFilterState>(this.initial.productFilters);
  /** evolution drafts keyed by petId */
  readonly evolutionDrafts = signal<Record<number, EvolutionDraft>>(this.initial.evolutionDrafts);

  constructor() {
    effect(() => {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            products: this.products(),
            orders: this.orders(),
            appointments: this.appointments(),
            records: this.records(),
            vaccines: this.vaccines(),
            pets: this.pets(),
            productFilters: this.productFilters(),
            evolutionDrafts: this.evolutionDrafts(),
          })
        );
      } catch {}
    });
  }

  // ===== Orders (loja) =====
  createOrder(items: CartLine[], opts: { tutorId?: number; fulfillment?: Order['fulfillment'] }): Order {
    const id = nextId();
    const orderItems: OrderItem[] = items.map((i) => ({
      productId: i.productId,
      name: i.name,
      price: i.price,
      qty: i.qty,
    }));
    const total = +orderItems.reduce((s, i) => s + i.price * i.qty, 0).toFixed(2);
    const order: Order = {
      id,
      code: `PS-${2500 + (id % 1000)}`,
      tutorId: opts.tutorId ?? 1,
      date: new Date().toISOString(),
      items: orderItems,
      total,
      status: 'paid',
      fulfillment: opts.fulfillment ?? 'delivery',
    };
    // decrement stock for ordered products
    this.orders.update((arr) => [order, ...arr]);
    this.products.update((arr) =>
      arr.map((p) => {
        const line = orderItems.find((i) => i.productId === p.id);
        return line ? { ...p, stock: Math.max(0, p.stock - line.qty) } : p;
      })
    );
    return order;
  }

  setOrderStatus(id: number, status: Order['status']) {
    this.orders.update((arr) => arr.map((o) => (o.id === id ? { ...o, status } : o)));
  }

  // ===== Appointments (banho/tosa/vet) =====
  bookAppointment(a: Omit<Appointment, 'id'>): Appointment {
    const id = nextId();
    const appointment: Appointment = { ...a, id };
    this.appointments.update((arr) => [appointment, ...arr]);
    return appointment;
  }

  setAppointmentStatus(id: number, status: AppointmentStatus) {
    this.appointments.update((arr) => arr.map((a) => (a.id === id ? { ...a, status } : a)));
  }

  removeAppointment(id: number) {
    this.appointments.update((arr) => arr.filter((a) => a.id !== id));
  }

  // ===== Prontuário / vacinas =====
  addEvolution(e: Omit<MedicalRecord, 'id' | 'date'>): MedicalRecord {
    const id = nextId();
    const record: MedicalRecord = { ...e, id, date: new Date().toISOString() };
    this.records.update((arr) => [record, ...arr]);
    // keep the pet's current weight in sync with the latest evolution
    if (e.weight) {
      this.pets.update((arr) => arr.map((p) => (p.id === e.petId ? { ...p, weight: e.weight } : p)));
    }
    return record;
  }

  setEvolutionDraft(petId: number, draft: Partial<EvolutionDraft>) {
    this.evolutionDrafts.update((all) => {
      const current = all[petId] ?? EMPTY_DRAFT;
      return { ...all, [petId]: { ...current, ...draft } };
    });
  }

  clearEvolutionDraft(petId: number) {
    this.evolutionDrafts.update((all) => {
      const next = { ...all };
      delete next[petId];
      return next;
    });
  }

  getEvolutionDraft(petId: number): EvolutionDraft {
    return this.evolutionDrafts()[petId] ?? EMPTY_DRAFT;
  }

  addVaccine(v: Omit<Vaccine, 'id'>): Vaccine {
    const id = nextId();
    const vaccine: Vaccine = { ...v, id };
    this.vaccines.update((arr) => [vaccine, ...arr]);
    return vaccine;
  }

  // ===== Products & stock =====
  addProduct(p: Omit<Product, 'id' | 'slug'> & { slug?: string }): Product {
    const id = nextId();
    const product: Product = {
      ...p,
      id,
      slug: p.slug ?? `${slugify(p.name)}-${id}`,
      photoSeed: p.photoSeed || `new-${id}`,
    };
    this.products.update((arr) => [product, ...arr]);
    return product;
  }

  updateProduct(id: number, patch: Partial<Product>) {
    this.products.update((arr) => arr.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  }

  adjustStock(id: number, delta: number) {
    this.products.update((arr) =>
      arr.map((p) => (p.id === id ? { ...p, stock: Math.max(0, p.stock + delta) } : p))
    );
  }

  removeProduct(id: number) {
    this.products.update((arr) => arr.filter((p) => p.id !== id));
  }

  // ===== Filters =====
  setProductFilters(patch: Partial<ProductFilterState>) {
    this.productFilters.update((f) => ({ ...f, ...patch }));
  }

  reset() {
    const d = defaults();
    this.products.set(d.products);
    this.orders.set(d.orders);
    this.appointments.set(d.appointments);
    this.records.set(d.records);
    this.vaccines.set(d.vaccines);
    this.pets.set(d.pets);
    this.productFilters.set(d.productFilters);
    this.evolutionDrafts.set(d.evolutionDrafts);
  }
}
