import { createContext, useContext, useEffect, useState } from 'react'
import { getStoreConfig } from '../services/api'

const StoreConfigContext = createContext(null)

export function StoreConfigProvider({ children }) {
  const [config, setConfig] = useState({
    name: 'Mr. Laptop',
    logo: null,
    address: '',
    phone: '',
    email: '',
  })

  useEffect(() => {
    getStoreConfig()
      .then(res => setConfig(res.data))
      .catch(() => {})
  }, [])

  return (
    <StoreConfigContext.Provider value={config}>
      {children}
    </StoreConfigContext.Provider>
  )
}

export function useStoreConfig() {
  return useContext(StoreConfigContext)
}
