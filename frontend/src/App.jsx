import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Customers from './pages/Customers'
import Devices from './pages/Devices'
import Subscriptions from './pages/Subscriptions'
import Invoices from './pages/Invoices'
import SupportTickets from './pages/SupportTickets'
import IPNetworks from './pages/IPNetworks'

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/customers" element={<Customers />} />
          <Route path="/devices" element={<Devices />} />
          <Route path="/subscriptions" element={<Subscriptions />} />
          <Route path="/invoices" element={<Invoices />} />
          <Route path="/support-tickets" element={<SupportTickets />} />
          <Route path="/ip-networks" element={<IPNetworks />} />
        </Routes>
      </Layout>
    </Router>
  )
}

export default App

