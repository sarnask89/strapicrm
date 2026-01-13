import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  CreditCard,
  Plus,
  Search,
  Edit2,
  Trash2,
  X,
  Check,
  AlertCircle,
  Calendar,
  DollarSign
} from 'lucide-react'
import { fetchAll, create, update, remove } from '../config/api'

const cycleLabels = {
  monthly: 'Miesięcznie',
  quarterly: 'Kwartalnie',
  yearly: 'Rocznie',
}

function SubscriptionModal({ isOpen, onClose, subscription, onSave, customers, tariffs }) {
  const [formData, setFormData] = useState({
    planName: '',
    bandwidthDown: '',
    bandwidthUp: '',
    price: '',
    currency: 'PLN',
    billingCycle: 'monthly',
    startDate: new Date().toISOString().split('T')[0],
    customer: null,
    tariff: null,
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (subscription) {
      setFormData({
        planName: subscription.planName || '',
        bandwidthDown: subscription.bandwidthDown || '',
        bandwidthUp: subscription.bandwidthUp || '',
        price: subscription.price || '',
        currency: subscription.currency || 'PLN',
        billingCycle: subscription.billingCycle || 'monthly',
        startDate: subscription.startDate || new Date().toISOString().split('T')[0],
        customer: subscription.customer?.documentId || null,
        tariff: subscription.tariff?.documentId || null,
      })
    } else {
      setFormData({
        planName: '',
        bandwidthDown: '',
        bandwidthUp: '',
        price: '',
        currency: 'PLN',
        billingCycle: 'monthly',
        startDate: new Date().toISOString().split('T')[0],
        customer: null,
        tariff: null,
      })
    }
  }, [subscription])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const dataToSend = {
        ...formData,
        price: Number(formData.price) || 0,
        bandwidthDown: Number(formData.bandwidthDown) || 0,
        bandwidthUp: Number(formData.bandwidthUp) || 0,
      }

      if (subscription?.documentId) {
        await update('/subscriptions', subscription.documentId, dataToSend)
      } else {
        await create('/subscriptions', dataToSend)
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
        className="glass-card p-6 w-full max-w-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display text-2xl font-bold text-gradient">
            {subscription ? 'Edycja abonamentu' : 'Nowy abonament'}
          </h2>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-dark-800 text-dark-400 hover:text-white">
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
          <div>
            <label className="block text-sm font-medium text-dark-300 mb-2">Nazwa planu *</label>
            <input
              type="text"
              value={formData.planName}
              onChange={(e) => setFormData({ ...formData, planName: e.target.value })}
              className="input-field"
              required
              placeholder="np. Internet 100/50"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-dark-300 mb-2">Klient</label>
              <select
                value={formData.customer || ''}
                onChange={(e) => setFormData({ ...formData, customer: e.target.value || null })}
                className="input-field"
              >
                <option value="">-- Wybierz --</option>
                {customers.map((c) => (
                  <option key={c.documentId} value={c.documentId}>
                    {c.name || ''} {c.lastName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-300 mb-2">Taryfa</label>
              <select
                value={formData.tariff || ''}
                onChange={(e) => setFormData({ ...formData, tariff: e.target.value || null })}
                className="input-field"
              >
                <option value="">-- Wybierz --</option>
                {tariffs.map((t) => (
                  <option key={t.documentId} value={t.documentId}>
                    {t.name} ({t.price} PLN)
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-dark-300 mb-2">Download (Mbps) *</label>
              <input
                type="number"
                value={formData.bandwidthDown}
                onChange={(e) => setFormData({ ...formData, bandwidthDown: e.target.value })}
                className="input-field"
                required
                placeholder="100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-300 mb-2">Upload (Mbps) *</label>
              <input
                type="number"
                value={formData.bandwidthUp}
                onChange={(e) => setFormData({ ...formData, bandwidthUp: e.target.value })}
                className="input-field"
                required
                placeholder="50"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-dark-300 mb-2">Cena *</label>
              <input
                type="number"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                className="input-field"
                step="0.01"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-300 mb-2">Cykl</label>
              <select
                value={formData.billingCycle}
                onChange={(e) => setFormData({ ...formData, billingCycle: e.target.value })}
                className="input-field"
              >
                <option value="monthly">Miesięcznie</option>
                <option value="quarterly">Kwartalnie</option>
                <option value="yearly">Rocznie</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-300 mb-2">Data startu *</label>
              <input
                type="date"
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                className="input-field"
                required
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button type="button" onClick={onClose} className="btn-outline">Anuluj</button>
            <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
              {loading ? <span className="animate-spin">⏳</span> : <Check className="w-4 h-4" />}
              {subscription ? 'Zapisz' : 'Utwórz'}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  )
}

function Subscriptions() {
  const [subscriptions, setSubscriptions] = useState([])
  const [customers, setCustomers] = useState([])
  const [tariffs, setTariffs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [selectedSub, setSelectedSub] = useState(null)

  const loadData = async () => {
    try {
      setLoading(true)
      const [subsRes, custRes, tarRes] = await Promise.all([
        fetchAll('/subscriptions', { 'pagination[pageSize]': 100, 'populate': '*' }),
        fetchAll('/customers', { 'pagination[pageSize]': 200 }),
        fetchAll('/tariffs', { 'pagination[pageSize]': 100 }),
      ])
      setSubscriptions(subsRes.data || [])
      setCustomers(custRes.data || [])
      setTariffs(tarRes.data || [])
      setError(null)
    } catch (err) {
      setError('Nie można załadować danych')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleDelete = async (sub) => {
    if (!confirm(`Usunąć abonament "${sub.planName}"?`)) return
    try {
      await remove('/subscriptions', sub.documentId)
      loadData()
    } catch (err) {
      alert('Błąd usuwania')
    }
  }

  const filtered = subscriptions.filter((s) => {
    const q = search.toLowerCase()
    return s.planName?.toLowerCase().includes(q) || s.customer?.lastName?.toLowerCase().includes(q)
  })

  const totalRevenue = subscriptions
    .filter(s => !s.endDate || new Date(s.endDate) > new Date())
    .reduce((sum, s) => sum + (s.price || 0), 0)

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-500" />
          <input
            type="text"
            placeholder="Szukaj abonamentów..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-12"
          />
        </div>
        <button
          onClick={() => { setSelectedSub(null); setModalOpen(true) }}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Nowy abonament
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary-500/10">
              <CreditCard className="w-5 h-5 text-primary-400" />
            </div>
            <div>
              <p className="text-2xl font-display font-bold text-white">{subscriptions.length}</p>
              <p className="text-sm text-dark-500">Wszystkie</p>
            </div>
          </div>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-green-500/10">
              <Check className="w-5 h-5 text-green-400" />
            </div>
            <div>
              <p className="text-2xl font-display font-bold text-green-400">{subscriptions.filter(s => !s.endDate || new Date(s.endDate) > new Date()).length}</p>
              <p className="text-sm text-dark-500">Aktywne</p>
            </div>
          </div>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-accent-500/10">
              <DollarSign className="w-5 h-5 text-accent-400" />
            </div>
            <div>
              <p className="text-2xl font-display font-bold text-accent-400">{totalRevenue.toFixed(2)}</p>
              <p className="text-sm text-dark-500">PLN / mies.</p>
            </div>
          </div>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-card p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-amber-500/10">
              <Calendar className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <p className="text-2xl font-display font-bold text-amber-400">{subscriptions.filter(s => s.renewalDate && new Date(s.renewalDate) <= new Date(Date.now() + 30*24*60*60*1000)).length}</p>
              <p className="text-sm text-dark-500">Do odnowienia</p>
            </div>
          </div>
        </motion.div>
      </div>

      {error && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400">
          <AlertCircle className="w-5 h-5" />
          <span>{error}</span>
        </div>
      )}

      {/* Table */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card overflow-hidden">
        {loading ? (
          <div className="p-12 text-center">
            <div className="animate-spin w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full mx-auto" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-dark-900/50 border-b border-dark-700">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-dark-400 uppercase">Abonament</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-dark-400 uppercase">Klient</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-dark-400 uppercase">Cena</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-dark-400 uppercase">Okres</th>
                  <th className="px-6 py-4 text-right text-xs font-semibold text-dark-400 uppercase">Akcje</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dark-800">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-dark-500">Brak abonamentów</td>
                  </tr>
                ) : (
                  filtered.map((sub, idx) => (
                    <motion.tr
                      key={sub.documentId}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: idx * 0.03 }}
                      className="hover:bg-dark-800/30"
                    >
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-medium text-white">{sub.planName}</p>
                          <p className="text-sm text-dark-500">
                            {sub.bandwidthDown}/{sub.bandwidthUp} Mbps • {cycleLabels[sub.billingCycle] || sub.billingCycle}
                          </p>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-dark-300">
                        {sub.customer ? `${sub.customer.name || ''} ${sub.customer.lastName}` : '-'}
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-mono text-accent-400">{sub.price?.toFixed(2) || '0.00'} PLN</span>
                      </td>
                      <td className="px-6 py-4 text-dark-400 text-sm">
                        {sub.startDate ? new Date(sub.startDate).toLocaleDateString('pl-PL') : '-'}
                        {sub.endDate && ` → ${new Date(sub.endDate).toLocaleDateString('pl-PL')}`}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex justify-end gap-2">
                          <button onClick={() => { setSelectedSub(sub); setModalOpen(true) }} className="p-2 rounded-lg hover:bg-primary-500/10 text-dark-400 hover:text-primary-400">
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button onClick={() => handleDelete(sub)} className="p-2 rounded-lg hover:bg-red-500/10 text-dark-400 hover:text-red-400">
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

      <AnimatePresence>
        {modalOpen && (
          <SubscriptionModal
            isOpen={modalOpen}
            onClose={() => setModalOpen(false)}
            subscription={selectedSub}
            onSave={loadData}
            customers={customers}
            tariffs={tariffs}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

export default Subscriptions


