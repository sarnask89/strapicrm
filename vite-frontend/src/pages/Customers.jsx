import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Users,
  Plus,
  Search,
  Edit2,
  Trash2,
  Eye,
  Phone,
  Mail,
  MapPin,
  X,
  Check,
  AlertCircle
} from 'lucide-react'
import { api, fetchAll, create, update, remove } from '../config/api'

const statusColors = {
  connected: 'bg-green-500/20 text-green-400 border-green-500/30',
  waiting: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  suspended: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
  disconnected: 'bg-red-500/20 text-red-400 border-red-500/30',
}

const statusLabels = {
  connected: 'Podłączony',
  waiting: 'Oczekujący',
  suspended: 'Zawieszony',
  disconnected: 'Odłączony',
}

function CustomerModal({ isOpen, onClose, customer, onSave }) {
  const [formData, setFormData] = useState({
    customerId: '',
    name: '',
    lastName: '',
    customerType: 'individual',
    email: '',
    phone: '',
    address: '',
    city: '',
    postalCode: '',
    status: 'waiting',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (customer) {
      setFormData({
        customerId: customer.customerId || '',
        name: customer.name || '',
        lastName: customer.lastName || '',
        customerType: customer.customerType || 'individual',
        email: customer.email || '',
        phone: customer.phone || '',
        address: customer.address || '',
        city: customer.city || '',
        postalCode: customer.postalCode || '',
        status: customer.status || 'waiting',
      })
    } else {
      setFormData({
        customerId: `CL${Date.now()}`,
        name: '',
        lastName: '',
        customerType: 'individual',
        email: '',
        phone: '',
        address: '',
        city: '',
        postalCode: '',
        status: 'waiting',
      })
    }
  }, [customer])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const dataToSend = {
        ...formData,
        registrationDate: formData.registrationDate || new Date().toISOString().split('T')[0],
      }

      if (customer?.documentId) {
        await update('/customers', customer.documentId, dataToSend)
      } else {
        await create('/customers', dataToSend)
      }
      onSave()
      onClose()
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Błąd zapisu')
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-dark-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="glass-card p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display text-2xl font-bold text-gradient">
            {customer ? 'Edycja klienta' : 'Nowy klient'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-dark-800 text-dark-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="flex items-center gap-2 p-4 mb-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400">
            <AlertCircle className="w-5 h-5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-dark-300 mb-2">ID Klienta</label>
              <input
                type="text"
                value={formData.customerId}
                onChange={(e) => setFormData({ ...formData, customerId: e.target.value })}
                className="input-field"
                placeholder="CL..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-300 mb-2">Typ</label>
              <select
                value={formData.customerType}
                onChange={(e) => setFormData({ ...formData, customerType: e.target.value })}
                className="input-field"
              >
                <option value="individual">Osoba fizyczna</option>
                <option value="business">Firma</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-300 mb-2">Status</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="input-field"
              >
                <option value="waiting">Oczekujący</option>
                <option value="connected">Podłączony</option>
                <option value="suspended">Zawieszony</option>
                <option value="disconnected">Odłączony</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-dark-300 mb-2">
                {formData.customerType === 'business' ? 'Nazwa firmy *' : 'Imię'}
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="input-field"
                required={formData.customerType === 'business'}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-300 mb-2">Nazwisko *</label>
              <input
                type="text"
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                className="input-field"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-dark-300 mb-2">Email</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-300 mb-2">Telefon</label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-dark-300 mb-2">Adres</label>
            <input
              type="text"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              className="input-field"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-dark-300 mb-2">Miasto</label>
              <input
                type="text"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-300 mb-2">Kod pocztowy</label>
              <input
                type="text"
                value={formData.postalCode}
                onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })}
                className="input-field"
                placeholder="00-000"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="btn-outline"
            >
              Anuluj
            </button>
            <button
              type="submit"
              disabled={loading}
              className="btn-primary flex items-center gap-2"
            >
              {loading ? (
                <span className="animate-spin">⏳</span>
              ) : (
                <Check className="w-4 h-4" />
              )}
              {customer ? 'Zapisz' : 'Utwórz'}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  )
}

function Customers() {
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [selectedCustomer, setSelectedCustomer] = useState(null)

  const loadCustomers = async () => {
    try {
      setLoading(true)
      const response = await fetchAll('/customers', { 
        'pagination[pageSize]': 100,
        'sort[0]': 'createdAt:desc'
      })
      setCustomers(response.data || [])
      setError(null)
    } catch (err) {
      console.error('Error loading customers:', err)
      setError('Nie można załadować klientów')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadCustomers()
  }, [])

  const handleDelete = async (customer) => {
    if (!confirm(`Czy na pewno chcesz usunąć klienta ${customer.name || ''} ${customer.lastName}?`)) {
      return
    }
    try {
      await remove('/customers', customer.documentId)
      loadCustomers()
    } catch (err) {
      alert('Błąd usuwania: ' + (err.response?.data?.error?.message || err.message))
    }
  }

  const filteredCustomers = customers.filter((c) => {
    const searchLower = search.toLowerCase()
    return (
      c.name?.toLowerCase().includes(searchLower) ||
      c.lastName?.toLowerCase().includes(searchLower) ||
      c.email?.toLowerCase().includes(searchLower) ||
      c.phone?.includes(search) ||
      c.customerId?.toLowerCase().includes(searchLower)
    )
  })

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-500" />
          <input
            type="text"
            placeholder="Szukaj klientów..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-12"
          />
        </div>
        <button
          onClick={() => {
            setSelectedCustomer(null)
            setModalOpen(true)
          }}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Nowy klient
        </button>
      </div>

      {/* Error */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400"
        >
          <AlertCircle className="w-5 h-5" />
          <span>{error}</span>
        </motion.div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Wszyscy', value: customers.length, color: 'primary' },
          { label: 'Podłączeni', value: customers.filter(c => c.status === 'connected').length, color: 'green' },
          { label: 'Oczekujący', value: customers.filter(c => c.status === 'waiting').length, color: 'amber' },
          { label: 'Zawieszeni', value: customers.filter(c => c.status === 'suspended').length, color: 'orange' },
        ].map((stat, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="glass-card p-4 text-center"
          >
            <p className={`text-2xl font-display font-bold text-${stat.color}-400`}>{stat.value}</p>
            <p className="text-sm text-dark-500">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card overflow-hidden"
      >
        {loading ? (
          <div className="p-12 text-center">
            <div className="animate-spin w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full mx-auto" />
            <p className="mt-4 text-dark-400">Ładowanie...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-dark-900/50 border-b border-dark-700">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-dark-400 uppercase tracking-wider">Klient</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-dark-400 uppercase tracking-wider">Kontakt</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-dark-400 uppercase tracking-wider">Adres</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-dark-400 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-right text-xs font-semibold text-dark-400 uppercase tracking-wider">Akcje</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dark-800">
                {filteredCustomers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-dark-500">
                      {search ? 'Brak wyników wyszukiwania' : 'Brak klientów'}
                    </td>
                  </tr>
                ) : (
                  filteredCustomers.map((customer, idx) => (
                    <motion.tr
                      key={customer.documentId || customer.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className="hover:bg-dark-800/30 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white font-bold">
                            {(customer.name?.[0] || customer.lastName?.[0] || '?')}
                          </div>
                          <div>
                            <p className="font-medium text-white">
                              {customer.name ? `${customer.name} ${customer.lastName || ''}` : customer.lastName}
                            </p>
                            <p className="text-sm text-dark-500">{customer.customerId}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="space-y-1">
                          {customer.phone && (
                            <div className="flex items-center gap-2 text-sm text-dark-300">
                              <Phone className="w-4 h-4 text-dark-500" />
                              {customer.phone}
                            </div>
                          )}
                          {customer.email && (
                            <div className="flex items-center gap-2 text-sm text-dark-300">
                              <Mail className="w-4 h-4 text-dark-500" />
                              {customer.email}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        {customer.address && (
                          <div className="flex items-center gap-2 text-sm text-dark-300">
                            <MapPin className="w-4 h-4 text-dark-500" />
                            <span>{customer.address}{customer.city ? `, ${customer.city}` : ''}</span>
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex px-3 py-1 rounded-full text-xs font-medium border ${statusColors[customer.status] || statusColors.waiting}`}>
                          {statusLabels[customer.status] || customer.status || 'Oczekujący'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => {
                              setSelectedCustomer(customer)
                              setModalOpen(true)
                            }}
                            className="p-2 rounded-lg hover:bg-primary-500/10 text-dark-400 hover:text-primary-400 transition-colors"
                            title="Edytuj"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(customer)}
                            className="p-2 rounded-lg hover:bg-red-500/10 text-dark-400 hover:text-red-400 transition-colors"
                            title="Usuń"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>

      {/* Modal */}
      <AnimatePresence>
        {modalOpen && (
          <CustomerModal
            isOpen={modalOpen}
            onClose={() => setModalOpen(false)}
            customer={selectedCustomer}
            onSave={loadCustomers}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

export default Customers


