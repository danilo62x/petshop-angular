// ===== Shared domain types for the Pet Shop / Veterinary template =====

export type Species = 'dog' | 'cat' | 'other'

export type ProductCategory =
  | 'racao'
  | 'petiscos'
  | 'higiene'
  | 'brinquedos'
  | 'acessorios'
  | 'medicamentos'

export interface Product {
  id: number
  slug: string
  name: string
  category: ProductCategory
  /** which species the product targets; 'all' = generic */
  species: Species | 'all'
  brand: string
  price: number
  /** previous price for discount display (optional) */
  priceOld?: number
  stock: number
  /** reorder threshold — at or below means "low stock" */
  reorderLevel: number
  rating: number
  description: string
  /** picsum seed for the product photo */
  photoSeed: string
  bestseller?: boolean
  isNew?: boolean
}

export type ServiceCategory = 'banho' | 'tosa' | 'consulta' | 'vacina'

export interface Service {
  id: number
  slug: string
  name: string
  category: ServiceCategory
  /** duration in minutes */
  duration: number
  price: number
  description: string
  icon: string
}

export interface Tutor {
  id: number
  name: string
  email: string
  phone: string
  /** ISO date the tutor became a client */
  since: string
  address: string
  avatarSeed: string
}

export interface Vaccine {
  id: number
  petId: number
  name: string
  /** date the dose was applied (ISO) */
  date: string
  /** next dose due date (ISO), if any */
  nextDose?: string
  vet: string
  batch: string
}

export interface Pet {
  id: number
  name: string
  species: Species
  breed: string
  /** ISO birthdate */
  birthdate: string
  /** weight in kilograms */
  weight: number
  sex: 'male' | 'female'
  tutorId: number
  photoSeed: string
  allergies: string[]
  /** chronic conditions / observations */
  conditions: string[]
}

/** A clinical evolution / consultation note (prontuário). */
export interface MedicalRecord {
  id: number
  petId: number
  /** ISO datetime of the consultation */
  date: string
  vet: string
  /** queixa / motivo da consulta */
  complaint: string
  /** exame físico */
  exam: string
  /** diagnóstico */
  diagnosis: string
  /** prescrição / conduta */
  prescription: string
  weight: number
}

export type AppointmentStatus = 'scheduled' | 'in_progress' | 'completed' | 'cancelled'

export interface Appointment {
  id: number
  serviceId: number
  petId: number
  tutorId: number
  /** ISO datetime */
  datetime: string
  duration: number
  price: number
  status: AppointmentStatus
  notes: string
}

export interface OrderItem {
  productId: number
  name: string
  price: number
  qty: number
}

export type OrderStatus = 'pending' | 'paid' | 'shipped' | 'delivered' | 'cancelled'

export interface Order {
  id: number
  code: string
  tutorId: number
  /** ISO datetime */
  date: string
  items: OrderItem[]
  total: number
  status: OrderStatus
  /** delivery | pickup */
  fulfillment: 'delivery' | 'pickup'
}

/** A persisted cart line. */
export interface CartLine {
  productId: number
  slug: string
  name: string
  price: number
  photoSeed: string
  stock: number
  qty: number
}

export interface PeriodSeries {
  categories: string[]
  sales: number[]
  revenue: number[]
}
