import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  HeadphonesIcon,
  Plus,
  Search,
  Edit2,
  Trash2,
  X,
  Check,
  AlertCircle,
  Clock,
  MessageSquare,
  AlertTriangle,
  CheckCircle
} from 'lucide-react'
import { fetchAll, create, update, remove } from '../config/api'

const priorityConfig = {
  low: { label: 'Niski', color: 'text-blue-400', bg: 'bg-blue-500/20' },
  medium: { label: 'Średni', color: 'text-amber-400', bg: 'bg-amber-500/20' },
  high: { label: 'Wysoki', color: 'text-orange-400', bg: 'bg-orange-500/20' },
  urgent: { label: 'Pilny', color: 'text-red-400', bg: 'bg-red-500/20' },
}

const statusConfig = {
  new: { label: 'Nowe', color: 'text-blue-400', bg: 'bg-blue-500/20', icon: Clock },
  open: { label: 'Otwarte', color: 'text-primary-400', bg: 'bg-primary-500/20', icon: MessageSquare },
  in_progress: { label: 'W realizacji', color: 'text-amber-400', bg: 'bg-amber-500/20', icon: Clock },
  waiting: { label: 'Oczekuje', color: 'text-purple-400', bg: 'bg-purple-500/20', icon: Clock },
  resolved: { label: 'Rozwiązane', color: 'text-green-400', bg: 'bg-green-500/20', icon: CheckCircle },
  closed: { label: 'Zamknięte', color: 'text-dark-400', bg: 'bg-dark-600/20', icon: Check },
}

function TicketModal({ isOpen, onClose, ticket, onSave, customers }) {
  const [formData, setFormData] = useState({
    ticketNumber: '',
    subject: '',
    description: '',
    priority: 'medium',
    status: 'new',
    customer: null,
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (ticket) {
      setFormData({
        ticketNumber: ticket.ticketNumber || '',
        subject: ticket.subject || '',
        description: ticket.description || '',
        priority: ticket.priority || 'medium',
        status: ticket.status || 'new',
        customer: ticket.customer?.documentId || null,
      })
    } else {
      setFormData({
        ticketNumber: `TKT${Date.now()}`,
        subject: '',
        description: '',
        priority: 'medium',
        status: 'new',
        customer: null,
      })
    }
  }, [ticket])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const dataToSend = {
        ...formData,
        createTime: formData.createTime || new Date().toISOString(),
      }

      if (ticket?.documentId) {
        await update('/support-tickets', ticket.documentId, dataToSend)
      } else {
        await create('/support-tickets', dataToSend)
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
            {ticket ? 'Edycja zgłoszenia' : 'Nowe zgłoszenie'}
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
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-dark-300 mb-2">Nr zgłoszenia</label>
              <input
                type="text"
                value={formData.ticketNumber}
                onChange={(e) => setFormData({ ...formData, ticketNumber: e.target.value })}
                className="input-field font-mono"
              />
            </div>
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
                    {c.firstName} {c.lastName}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-dark-300 mb-2">Temat *</label>
            <input
              type="text"
              value={formData.subject}
              onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
              className="input-field"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-dark-300 mb-2">Opis *</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="input-field resize-none"
              rows={4}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-dark-300 mb-2">Priorytet</label>
              <select
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                className="input-field"
              >
                <option value="low">Niski</option>
                <option value="medium">Średni</option>
                <option value="high">Wysoki</option>
                <option value="urgent">Pilny</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-300 mb-2">Status</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="input-field"
              >
                <option value="new">Nowe</option>
                <option value="open">Otwarte</option>
                <option value="in_progress">W realizacji</option>
                <option value="waiting">Oczekuje</option>
                <option value="resolved">Rozwiązane</option>
                <option value="closed">Zamknięte</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button type="button" onClick={onClose} className="btn-outline">Anuluj</button>
            <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
              {loading ? <span className="animate-spin">⏳</span> : <Check className="w-4 h-4" />}
              {ticket ? 'Zapisz' : 'Utwórz'}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  )
}

function SupportTickets() {
  const [tickets, setTickets] = useState([])
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [modalOpen, setModalOpen] = useState(false)
  const [selectedTicket, setSelectedTicket] = useState(null)

  const loadData = async () => {
    try {
      setLoading(true)
      const [ticketsRes, customersRes] = await Promise.all([
        fetchAll('/support-tickets', { 'pagination[pageSize]': 100, 'populate': 'customer', 'sort[0]': 'createdAt:desc' }),
        fetchAll('/customers', { 'pagination[pageSize]': 200 }),
      ])
      setTickets(ticketsRes.data || [])
      setCustomers(customersRes.data || [])
      setError(null)
    } catch (err) {
      setError('Nie można załadować zgłoszeń')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleDelete = async (ticket) => {
    if (!confirm(`Usunąć zgłoszenie "${ticket.subject}"?`)) return
    try {
      await remove('/support-tickets', ticket.documentId)
      loadData()
    } catch (err) {
      alert('Błąd usuwania')
    }
  }

  const filtered = tickets.filter((t) => {
    const q = search.toLowerCase()
    const matchesSearch =
      t.subject?.toLowerCase().includes(q) ||
      t.ticketNumber?.toLowerCase().includes(q) ||
      t.customer?.firstName?.toLowerCase().includes(q)
    const matchesStatus = statusFilter === 'all' || t.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const openCount = tickets.filter((t) => ['new', 'open', 'in_progress'].includes(t.status)).length
  const urgentCount = tickets.filter((t) => t.priority === 'urgent' && t.status !== 'closed').length

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4 flex-1">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-500" />
            <input
              type="text"
              placeholder="Szukaj zgłoszeń..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field pl-12"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-field w-auto"
          >
            <option value="all">Wszystkie</option>
            <option value="new">Nowe</option>
            <option value="open">Otwarte</option>
            <option value="in_progress">W realizacji</option>
            <option value="resolved">Rozwiązane</option>
            <option value="closed">Zamknięte</option>
          </select>
        </div>
        <button
          onClick={() => { setSelectedTicket(null); setModalOpen(true) }}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Nowe zgłoszenie
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary-500/10">
              <HeadphonesIcon className="w-5 h-5 text-primary-400" />
            </div>
            <div>
              <p className="text-2xl font-display font-bold text-white">{tickets.length}</p>
              <p className="text-sm text-dark-500">Wszystkie</p>
            </div>
          </div>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-amber-500/10">
              <Clock className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <p className="text-2xl font-display font-bold text-amber-400">{openCount}</p>
              <p className="text-sm text-dark-500">Otwarte</p>
            </div>
          </div>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-red-500/10">
              <AlertTriangle className="w-5 h-5 text-red-400" />
            </div>
            <div>
              <p className="text-2xl font-display font-bold text-red-400">{urgentCount}</p>
              <p className="text-sm text-dark-500">Pilne</p>
            </div>
          </div>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-card p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-green-500/10">
              <CheckCircle className="w-5 h-5 text-green-400" />
            </div>
            <div>
              <p className="text-2xl font-display font-bold text-green-400">
                {tickets.filter((t) => t.status === 'resolved').length}
              </p>
              <p className="text-sm text-dark-500">Rozwiązane</p>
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

      {/* Tickets List */}
      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full mx-auto" />
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.length === 0 ? (
            <div className="text-center py-12 text-dark-500">Brak zgłoszeń</div>
          ) : (
            filtered.map((ticket, idx) => {
              const priority = priorityConfig[ticket.priority] || priorityConfig.medium
              const status = statusConfig[ticket.status] || statusConfig.new
              const StatusIcon = status.icon

              return (
                <motion.div
                  key={ticket.documentId || ticket.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.03 }}
                  className="glass-card p-4 hover:bg-dark-800/30 transition-colors"
                >
                  <div className="flex items-start gap-4">
                    <div className={`p-3 rounded-xl ${status.bg}`}>
                      <StatusIcon className={`w-5 h-5 ${status.color}`} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h3 className="font-medium text-white truncate">{ticket.subject}</h3>
                          <p className="text-sm text-dark-500 mt-1">
                            {ticket.ticketNumber}
                            {ticket.customer && ` • ${ticket.customer.firstName} ${ticket.customer.lastName}`}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 flex-shrink-0">
                          <span className={`px-2 py-1 rounded-lg text-xs font-medium ${priority.bg} ${priority.color}`}>
                            {priority.label}
                          </span>
                          <span className={`px-2 py-1 rounded-lg text-xs font-medium ${status.bg} ${status.color}`}>
                            {status.label}
                          </span>
                        </div>
                      </div>

                      {ticket.description && (
                        <p className="text-sm text-dark-400 mt-2 line-clamp-2">{ticket.description}</p>
                      )}

                      <div className="flex items-center justify-between mt-3">
                        <p className="text-xs text-dark-600">
                          {ticket.createTime
                            ? new Date(ticket.createTime).toLocaleString('pl-PL')
                            : ticket.createdAt
                            ? new Date(ticket.createdAt).toLocaleString('pl-PL')
                            : ''}
                        </p>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => { setSelectedTicket(ticket); setModalOpen(true) }}
                            className="p-2 rounded-lg hover:bg-primary-500/10 text-dark-400 hover:text-primary-400"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(ticket)}
                            className="p-2 rounded-lg hover:bg-red-500/10 text-dark-400 hover:text-red-400"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )
            })
          )}
        </div>
      )}

      <AnimatePresence>
        {modalOpen && (
          <TicketModal
            isOpen={modalOpen}
            onClose={() => setModalOpen(false)}
            ticket={selectedTicket}
            onSave={loadData}
            customers={customers}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

export default SupportTickets











