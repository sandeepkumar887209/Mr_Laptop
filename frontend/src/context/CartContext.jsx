import { createContext, useContext, useReducer, useEffect, useState } from 'react'
import { useAuth } from './AuthContext'
import toast from 'react-hot-toast'

const CartContext = createContext(null)

function cartReducer(state, action) {
  switch (action.type) {
    case 'ADD_ITEM': {
      const existing = state.find(item => item.id === action.payload.id)
      if (existing) {
        return state.map(item =>
          item.id === action.payload.id
            ? { ...item, quantity: Math.min(item.quantity + (action.payload.quantity || 1), 10) }
            : item
        )
      }
      return [...state, { ...action.payload, quantity: action.payload.quantity || 1 }]
    }

    case 'REMOVE_ITEM':
      return state.filter(item => item.id !== action.payload)

    case 'UPDATE_QUANTITY': {
      if (action.payload.quantity < 1) return state
      return state.map(item =>
        item.id === action.payload.id
          ? { ...item, quantity: Math.min(action.payload.quantity, 10) }
          : item
      )
    }

    case 'CLEAR_CART':
      return []

    case 'LOAD_CART':
      return action.payload

    default:
      return state
  }
}

export function CartProvider({ children }) {
  const { user } = useAuth()
  const storageKey = `mr_laptop_cart_${user?.id || user?.email || 'guest'}`
  
  const [cartItems, dispatch] = useReducer(cartReducer, [])
  const [loadedKey, setLoadedKey] = useState(null)

  // Load cart when user changes (storageKey changes)
  useEffect(() => {
    try {
      let finalCart = []
      
      const stored = localStorage.getItem(storageKey)
      if (stored) {
        finalCart = JSON.parse(stored)
      }

      // Merge logic: If we are a logged in user, pull in any guest items left behind
      if (storageKey !== 'mr_laptop_cart_guest') {
        const guestStored = localStorage.getItem('mr_laptop_cart_guest')
        if (guestStored) {
          const guestCart = JSON.parse(guestStored)
          if (guestCart && guestCart.length > 0) {
            guestCart.forEach(guestItem => {
              const existingItem = finalCart.find(i => i.id === guestItem.id)
              if (existingItem) {
                existingItem.quantity = Math.min(existingItem.quantity + guestItem.quantity, 10)
              } else {
                finalCart.push(guestItem)
              }
            })
            // Clean up guest cart so it doesn't merge repeatedly
            localStorage.removeItem('mr_laptop_cart_guest')
            toast.success("Guest items merged into your cart!")
          }
        }
      }

      dispatch({ type: 'LOAD_CART', payload: finalCart })
    } catch {
      dispatch({ type: 'LOAD_CART', payload: [] })
    }
    setLoadedKey(storageKey)
  }, [storageKey])

  // Persist to localStorage only after the correct cart is loaded
  useEffect(() => {
    if (loadedKey === storageKey) {
      localStorage.setItem(storageKey, JSON.stringify(cartItems))
    }
  }, [cartItems, loadedKey, storageKey])

  const addToCart = (product, quantity = 1) => {
    dispatch({ type: 'ADD_ITEM', payload: { ...product, quantity } })
  }

  const removeFromCart = (productId) => {
    dispatch({ type: 'REMOVE_ITEM', payload: productId })
  }

  const updateQuantity = (productId, quantity) => {
    dispatch({ type: 'UPDATE_QUANTITY', payload: { id: productId, quantity } })
  }

  const clearCart = () => {
    dispatch({ type: 'CLEAR_CART' })
  }

  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0)

  const totalPrice = cartItems.reduce(
    (sum, item) => sum + parseFloat(item.effective_price || item.price) * item.quantity,
    0
  )

  const isInCart = (productId) => cartItems.some(item => item.id === productId)

  return (
    <CartContext.Provider value={{
      cartItems,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      totalItems,
      totalPrice,
      isInCart,
    }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}
