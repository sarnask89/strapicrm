import { Routes, Route } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Customers from './pages/Customers'
import Devices from './pages/Devices'
import Subscriptions from './pages/Subscriptions'
import Invoices from './pages/Invoices'
import IPNetworks from './pages/IPNetworks'
import SupportTickets from './pages/SupportTickets'

function App() {
  return (
    <Layout>
      <AnimatePresence mode="wait">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/customers" element={<Customers />} />
          <Route path="/devices" element={<Devices />} />
          <Route path="/subscriptions" element={<Subscriptions />} />
          <Route path="/invoices" element={<Invoices />} />
          <Route path="/ip-networks" element={<IPNetworks />} />
          <Route path="/support" element={<SupportTickets />} />
        </Routes>
      </AnimatePresence>
    </Layout>
  )
}

export default App











