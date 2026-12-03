import { createContext, useContext } from 'react'
import type { CartAction, CartLine } from './cart-model'
import type { Dispatch } from 'react'

export const CartContext = createContext<{
  lines: CartLine[]
  dispatch: Dispatch<CartAction>
  openCart: () => void
  announce: (message: string) => void
} | null>(null)

export function useCart() {
  const context = useContext(CartContext)
  if (!context) throw new Error('CartProvider is required')
  return context
}
