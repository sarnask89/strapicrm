import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  FileText,
  Search,
  Download,
  Eye,
  AlertCircle,
  CheckCircle,
  Clock,
  XCircle,
  DollarSign
} from 'lucide-react'
import { fetchAll } from '../config/api'

const statusConfig = {
  draft: { icon: Clock, color: 'text-dark-400', bg: 'bg-dark-600/20', label: 'Szkic' },
  sent: { icon: Clock, color: 'text-blue-400', bg: 'bg-blue-500/20', label: 'Wysłana' },
  paid: { icon: CheckCircle, color: 'text-green-400', bg: 'bg-green-500/20', label: 'Opłacona' },
  overdue: { icon: XCircle, color: 'text-red-400', bg: 'bg-red-500/20', label: 'Zaległa' },
  cancelled: { icon: XCircle, color: 'text-dark-500', bg: 'bg-dark-700/20', label: 'Anulowana' },
}

function Invoices() {
  const [invoices, setInvoices] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  useEffect(() => {
    const loadInvoices = async () => {
      try {
        setLoading(true)
        const response = await fetchAll('/invoices', {
          'pagination[pageSize]': 100,
          'populate': 'customer',
          'sort[0]': 'createdAt:desc',
        })
        setInvoices(response.data || [])
        setError(null)
      } catch (err) {
        console.error('Error:', err)
        setError('Nie można załadować faktur')
      } finally {
        setLoading(false)
      }
    }
    loadInvoices()
  }, [])

  const filtered = invoices.filter((inv) => {
    const q = search.toLowerCase()
    const matchesSearch =
      inv.invoiceNumber?.toLowerCase().includes(q) ||
      inv.customer?.firstName?.toLowerCase().includes(q) ||
      inv.customer?.lastName?.toLowerCase().includes(q)
    const matchesStatus = statusFilter === 'all' || inv.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const stats = {
    total: invoices.length,
    paid: invoices.filter((i) => i.status === 'paid').length,
    overdue: invoices.filter((i) => i.status === 'overdue').length,
    totalAmount: invoices.reduce((sum, i) => sum + (i.totalAmount || 0), 0),
    paidAmount: invoices.filter((i) => i.status === 'paid').reduce((sum, i) => sum + (i.totalAmount || 0), 0),
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-500" />
          <input
            type="text"
            placeholder="Szukaj faktur..."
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
          <option value="all">Wszystkie statusy</option>
          <option value="draft">Szkic</option>
          <option value="sent">Wysłane</option>
          <option value="paid">Opłacone</option>
          <option value="overdue">Zaległe</option>
        </select>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: 'Wszystkie', value: stats.total, icon: FileText, color: 'primary' },
          { label: 'Opłacone', value: stats.paid, icon: CheckCircle, color: 'green' },
          { label: 'Zaległe', value: stats.overdue, icon: XCircle, color: 'red' },
          { label: 'Suma brutto', value: `${stats.totalAmount.toFixed(2)} PLN`, icon: DollarSign, color: 'accent' },
          { label: 'Wpłacono', value: `${stats.paidAmount.toFixed(2)} PLN`, icon: DollarSign, color: 'green' },
        ].map((stat, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="glass-card p-4"
          >
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg bg-${stat.color}-500/10`}>
                <stat.icon className={`w-5 h-5 text-${stat.color}-400`} />
              </div>
              <div>
                <p className={`text-xl font-display font-bold text-${stat.color}-400`}>
                  {stat.value}
                </p>
                <p className="text-xs text-dark-500">{stat.label}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {error && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400">
          <AlertCircle className="w-5 h-5" />
          <span>{error}</span>
        </div>
      )}

      {/* Table */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="glass-card overflow-hidden"
      >
        {loading ? (
          <div className="p-12 text-center">
            <div className="animate-spin w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full mx-auto" />
            <p className="mt-4 text-dark-400">Ładowanie faktur...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-dark-900/50 border-b border-dark-700">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-dark-400 uppercase">Nr faktury</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-dark-400 uppercase">Klient</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-dark-400 uppercase">Data</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-dark-400 uppercase">Termin</th>
                  <th className="px-6 py-4 text-right text-xs font-semibold text-dark-400 uppercase">Kwota</th>
                  <th className="px-6 py-4 text-center text-xs font-semibold text-dark-400 uppercase">Status</th>
                  <th className="px-6 py-4 text-right text-xs font-semibold text-dark-400 uppercase">Akcje</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dark-800">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-dark-500">
                      {search || statusFilter !== 'all' ? 'Brak wyników' : 'Brak faktur'}
                    </td>
                  </tr>
                ) : (
                  filtered.map((invoice, idx) => {
                    const status = statusConfig[invoice.status] || statusConfig.draft
                    const StatusIcon = status.icon
                    return (
                      <motion.tr
                        key={invoice.documentId || invoice.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.03 }}
                        className="hover:bg-dark-800/30 transition-colors"
                      >
                        <td className="px-6 py-4">
                          <span className="font-mono text-primary-400 font-medium">
                            {invoice.invoiceNumber || `INV-${invoice.id}`}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-dark-300">
                          {invoice.customer
                            ? `${invoice.customer.firstName} ${invoice.customer.lastName}`
                            : '-'}
                        </td>
                        <td className="px-6 py-4 text-dark-400 text-sm">
                          {invoice.issueDate
                            ? new Date(invoice.issueDate).toLocaleDateString('pl-PL')
                            : '-'}
                        </td>
                        <td className="px-6 py-4 text-dark-400 text-sm">
                          {invoice.dueDate
                            ? new Date(invoice.dueDate).toLocaleDateString('pl-PL')
                            : '-'}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <span className="font-mono text-white font-medium">
                            {(invoice.totalAmount || 0).toFixed(2)} PLN
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex justify-center">
                            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${status.bg} ${status.color}`}>
                              <StatusIcon className="w-3.5 h-3.5" />
                              {status.label}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              className="p-2 rounded-lg hover:bg-primary-500/10 text-dark-400 hover:text-primary-400 transition-colors"
                              title="Podgląd"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              className="p-2 rounded-lg hover:bg-accent-500/10 text-dark-400 hover:text-accent-400 transition-colors"
                              title="Pobierz PDF"
                            >
                              <Download className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>
    </div>
  )
}

export default Invoices











