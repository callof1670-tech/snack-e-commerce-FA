"use client"

import { useSyncExternalStore } from "react"
import type { Product } from "@/lib/products"

const STORAGE_KEY = "khoshmaze-wishlist"
const EMPTY: Product[] = []

let cache: Product[] | null = null
const listeners = new Set<() => void>()

function read(): Product[] {
  if (cache) return cache
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : EMPTY
    cache = Array.isArray(parsed) ? (parsed as Product[]) : EMPTY
  } catch {
    cache = EMPTY
  }
  return cache
}

function write(next: Product[]) {
  cache = next
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {}
  listeners.forEach((l) => l())
}

function subscribe(callback: () => void) {
  listeners.add(callback)
  // اگر تب دیگری لیست را عوض کرد، اینجا هم به‌روز شود
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      cache = null
      callback()
    }
  }
  window.addEventListener("storage", onStorage)
  return () => {
    listeners.delete(callback)
    window.removeEventListener("storage", onStorage)
  }
}

function getServerSnapshot() {
  return EMPTY
}

export function toggleWishlist(product: Product) {
  const current = read()
  if (current.some((p) => p.id === product.id)) {
    write(current.filter((p) => p.id !== product.id))
  } else {
    write([...current, product])
  }
}

export function removeFromWishlist(id: string) {
  write(read().filter((p) => p.id !== id))
}

export function useWishlist() {
  const items = useSyncExternalStore(subscribe, read, getServerSnapshot)
  return {
    items,
    count: items.length,
    has: (id: string) => items.some((p) => p.id === id),
    toggle: toggleWishlist,
    remove: removeFromWishlist,
  }
}