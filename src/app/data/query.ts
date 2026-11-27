import type {
  Appointment,
  MedicalRecord,
  Order,
  Pet,
  Product,
  ProductCategory,
  Service,
  Species,
  Vaccine,
} from './types'

// ===================== Products / shop =====================

export interface ProductFilters {
  search?: string
  category?: ProductCategory | 'all'
  species?: Species | 'all'
  minPrice?: number
  maxPrice?: number
  sort?: 'relevance' | 'price-asc' | 'price-desc' | 'name'
}

export function filterProducts(products: Product[], f: ProductFilters): Product[] {
  let out = products.slice()
  if (f.search) {
    const q = f.search.toLowerCase()
    out = out.filter(
      (p) => p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q)
    )
  }
  if (f.category && f.category !== 'all') out = out.filter((p) => p.category === f.category)
  if (f.species && f.species !== 'all') {
    out = out.filter((p) => p.species === f.species || p.species === 'all')
  }
  if (f.minPrice != null) out = out.filter((p) => p.price >= f.minPrice!)
  if (f.maxPrice != null) out = out.filter((p) => p.price <= f.maxPrice!)

  switch (f.sort) {
    case 'price-asc':
      out.sort((a, b) => a.price - b.price)
      break
    case 'price-desc':
      out.sort((a, b) => b.price - a.price)
      break
    case 'name':
      out.sort((a, b) => a.name.localeCompare(b.name))
      break
    default:
      break
  }
  return out
}

export function byCategory(products: Product[]): Record<ProductCategory, Product[]> {
  return products.reduce(
    (acc, p) => {
      ;(acc[p.category] ??= []).push(p)
      return acc
    },
    {} as Record<ProductCategory, Product[]>
  )
}

export function bestSellers(products: Product[], limit = 8): Product[] {
  return products.filter((p) => p.bestseller).slice(0, limit)
}

export function relatedProducts(products: Product[], product: Product, limit = 4): Product[] {
  return products
    .filter((p) => p.id !== product.id && p.category === product.category)
    .slice(0, limit)
}

/** Products at or below their reorder level. */
export function lowStock(products: Product[]): Product[] {
  return products
    .filter((p) => p.stock <= p.reorderLevel)
    .sort((a, b) => a.stock - b.stock)
}

// ===================== Appointments =====================

function sameDay(iso: string, ref: Date): boolean {
  const d = new Date(iso)
  return (
    d.getFullYear() === ref.getFullYear() &&
    d.getMonth() === ref.getMonth() &&
    d.getDate() === ref.getDate()
  )
}

export function filterAppointments(
  appointments: Appointment[],
  opts: { date?: Date; status?: Appointment['status']; serviceId?: number } = {}
): Appointment[] {
  let out = appointments.slice()
  if (opts.date) out = out.filter((a) => sameDay(a.datetime, opts.date!))
  if (opts.status) out = out.filter((a) => a.status === opts.status)
  if (opts.serviceId) out = out.filter((a) => a.serviceId === opts.serviceId)
  return out.sort((a, b) => +new Date(a.datetime) - +new Date(b.datetime))
}

export function todaysAppointments(appointments: Appointment[]): Appointment[] {
  return filterAppointments(appointments, { date: new Date() })
}

/** Appointments within the next `days` days (inclusive of today). */
export function weekAppointments(appointments: Appointment[], days = 7): Appointment[] {
  const start = new Date()
  start.setHours(0, 0, 0, 0)
  const end = new Date(start)
  end.setDate(end.getDate() + days)
  return appointments
    .filter((a) => {
      const d = new Date(a.datetime)
      return d >= start && d < end
    })
    .sort((a, b) => +new Date(a.datetime) - +new Date(b.datetime))
}

export function upcomingAppointments(appointments: Appointment[], limit = 5): Appointment[] {
  const now = Date.now()
  return appointments
    .filter((a) => +new Date(a.datetime) >= now && a.status !== 'cancelled')
    .sort((a, b) => +new Date(a.datetime) - +new Date(b.datetime))
    .slice(0, limit)
}

// ===================== Pets / prontuário =====================

/** All medical records for a pet, newest first. */
export function petHistory(records: MedicalRecord[], petId: number): MedicalRecord[] {
  return records
    .filter((r) => r.petId === petId)
    .sort((a, b) => +new Date(b.date) - +new Date(a.date))
}

/** All vaccines for a pet, newest first. */
export function petVaccines(vaccines: Vaccine[], petId: number): Vaccine[] {
  return vaccines
    .filter((v) => v.petId === petId)
    .sort((a, b) => +new Date(b.date) - +new Date(a.date))
}

export function petsForTutor(pets: Pet[], tutorId: number): Pet[] {
  return pets.filter((p) => p.tutorId === tutorId)
}

// ===================== Orders =====================

export function ordersForTutor(orders: Order[], tutorId: number): Order[] {
  return orders
    .filter((o) => o.tutorId === tutorId)
    .sort((a, b) => +new Date(b.date) - +new Date(a.date))
}

// ===================== Metrics / dashboard =====================

export interface DashboardMetrics {
  /** revenue from completed/paid loja orders + completed services */
  revenue: number
  todayAppointments: number
  petsAttended: number
  productsSold: number
}

export function metrics(
  orders: Order[],
  appointments: Appointment[]
): DashboardMetrics {
  const paidOrders = orders.filter((o) => o.status !== 'cancelled' && o.status !== 'pending')
  const orderRevenue = paidOrders.reduce((s, o) => s + o.total, 0)
  const completed = appointments.filter((a) => a.status === 'completed')
  const serviceRevenue = completed.reduce((s, a) => s + a.price, 0)
  const productsSold = paidOrders.reduce(
    (s, o) => s + o.items.reduce((q, it) => q + it.qty, 0),
    0
  )
  const petsAttended = new Set(completed.map((a) => a.petId)).size
  return {
    revenue: +(orderRevenue + serviceRevenue).toFixed(2),
    todayAppointments: todaysAppointments(appointments).length,
    petsAttended,
    productsSold,
  }
}

/** Best-selling products derived from order items. */
export function bestSellingFromOrders(
  orders: Order[],
  products: Product[],
  limit = 5
): { product: Product; qty: number }[] {
  const tally = new Map<number, number>()
  orders
    .filter((o) => o.status !== 'cancelled')
    .forEach((o) => o.items.forEach((it) => tally.set(it.productId, (tally.get(it.productId) ?? 0) + it.qty)))
  return [...tally.entries()]
    .map(([productId, qty]) => ({ product: products.find((p) => p.id === productId)!, qty }))
    .filter((x) => x.product)
    .sort((a, b) => b.qty - a.qty)
    .slice(0, limit)
}

/** Count of appointments grouped by service (donut data). */
export function appointmentsByService(
  appointments: Appointment[],
  services: Service[]
): { service: Service; count: number }[] {
  const tally = new Map<number, number>()
  appointments
    .filter((a) => a.status !== 'cancelled')
    .forEach((a) => tally.set(a.serviceId, (tally.get(a.serviceId) ?? 0) + 1))
  return services
    .map((service) => ({ service, count: tally.get(service.id) ?? 0 }))
    .filter((x) => x.count > 0)
    .sort((a, b) => b.count - a.count)
}

// ===================== Pagination =====================

export function paginate<T>(items: T[], page: number, pageSize: number): T[] {
  const start = (page - 1) * pageSize
  return items.slice(start, start + pageSize)
}

export function pageCount(total: number, pageSize: number): number {
  return Math.max(1, Math.ceil(total / pageSize))
}
