import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Network,
  Plus,
  Search,
  Edit2,
  Trash2,
  X,
  Check,
  AlertCircle,
  Globe,
  Server
} from 'lucide-react'
import { fetchAll, create, update, remove } from '../config/api'

function NetworkModal({ isOpen, onClose, network, onSave }) {
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    mask: '',
    prefix: '',
    gateway: '',
    dns: '',
    vlanId: '',
    notes: '',
    disabled: false,
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (network) {
      setFormData({
        name: network.name || '',
        address: network.address || '',
        mask: network.mask || '',
        prefix: network.prefix || '',
        gateway: network.gateway || '',
        dns: network.dns || '',
        vlanId: network.vlanId || '',
        notes: network.notes || '',
        disabled: network.disabled || false,
      })
    } else {
      setFormData({
        name: '',
        address: '',
        mask: '255.255.255.0',
        prefix: '24',
        gateway: '',
        dns: '',
        vlanId: '',
        notes: '',
        disabled: false,
      })
    }
  }, [network])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const dataToSend = {
        ...formData,
        vlanId: formData.vlanId ? Number(formData.vlanId) : null,
      }

      if (network?.documentId) {
        await update('/networks', network.documentId, dataToSend)
      } else {
        await create('/networks', dataToSend)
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
            {network ? 'Edycja sieci' : 'Nowa sieć IP'}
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
            <label className="block text-sm font-medium text-dark-300 mb-2">Nazwa sieci</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="input-field"
              required
              placeholder="np. LAN-Biuro"
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-dark-300 mb-2">Adres sieci *</label>
              <input
                type="text"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className="input-field font-mono"
                placeholder="192.168.1.0"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-300 mb-2">Maska *</label>
              <input
                type="text"
                value={formData.mask}
                onChange={(e) => setFormData({ ...formData, mask: e.target.value })}
                className="input-field font-mono"
                placeholder="255.255.255.0"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-300 mb-2">Prefix (CIDR)</label>
              <input
                type="number"
                value={formData.prefix}
                onChange={(e) => setFormData({ ...formData, prefix: e.target.value })}
                className="input-field"
                placeholder="24"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-dark-300 mb-2">Gateway</label>
              <input
                type="text"
                value={formData.gateway}
                onChange={(e) => setFormData({ ...formData, gateway: e.target.value })}
                className="input-field font-mono"
                placeholder="192.168.1.1"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-300 mb-2">DNS</label>
              <input
                type="text"
                value={formData.dns}
                onChange={(e) => setFormData({ ...formData, dns: e.target.value })}
                className="input-field font-mono"
                placeholder="8.8.8.8"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-300 mb-2">VLAN ID</label>
              <input
                type="number"
                value={formData.vlanId}
                onChange={(e) => setFormData({ ...formData, vlanId: e.target.value })}
                className="input-field"
                placeholder="100"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-dark-300 mb-2">Notatki</label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="input-field resize-none"
              rows={3}
            />
          </div>

          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="disabled"
              checked={formData.disabled}
              onChange={(e) => setFormData({ ...formData, disabled: e.target.checked })}
              className="w-5 h-5 rounded border-dark-600 bg-dark-900 text-primary-500 focus:ring-primary-500"
            />
            <label htmlFor="disabled" className="text-dark-300">Sieć wyłączona</label>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button type="button" onClick={onClose} className="btn-outline">Anuluj</button>
            <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
              {loading ? <span className="animate-spin">⏳</span> : <Check className="w-4 h-4" />}
              {network ? 'Zapisz' : 'Utwórz'}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  )
}

function IPNetworks() {
  const [networks, setNetworks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [selectedNetwork, setSelectedNetwork] = useState(null)

  const loadNetworks = async () => {
    try {
      setLoading(true)
      const response = await fetchAll('/networks', { 'pagination[pageSize]': 100 })
      setNetworks(response.data || [])
      setError(null)
    } catch (err) {
      setError('Nie można załadować sieci')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadNetworks()
  }, [])

  const handleDelete = async (network) => {
    if (!confirm(`Usunąć sieć "${network.name}"?`)) return
    try {
      await remove('/networks', network.documentId)
      loadNetworks()
    } catch (err) {
      alert('Błąd usuwania')
    }
  }

  const filtered = networks.filter((n) => {
    const q = search.toLowerCase()
    return n.name?.toLowerCase().includes(q) || n.address?.includes(search)
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-500" />
          <input
            type="text"
            placeholder="Szukaj sieci..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-12"
          />
        </div>
        <button
          onClick={() => { setSelectedNetwork(null); setModalOpen(true) }}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Nowa sieć
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400">
          <AlertCircle className="w-5 h-5" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full mx-auto" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.length === 0 ? (
            <div className="col-span-full text-center py-12 text-dark-500">Brak sieci</div>
          ) : (
            filtered.map((network, idx) => (
              <motion.div
                key={network.documentId || network.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="glass-card p-5 card-hover"
              >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className={`p-3 rounded-xl ${network.disabled ? 'bg-dark-700' : 'bg-primary-500/10'}`}>
                        {network.disabled ? (
                          <Server className="w-6 h-6 text-dark-500" />
                        ) : (
                          <Globe className="w-6 h-6 text-primary-400" />
                        )}
                      </div>
                      <div>
                        <h3 className="font-medium text-white">{network.name}</h3>
                        <p className="text-sm text-dark-500">
                          {network.disabled ? 'Wyłączona' : 'Aktywna'}
                        </p>
                      </div>
                    </div>
                  {network.vlanId && (
                    <span className="px-2 py-1 rounded-lg bg-dark-800 text-xs text-dark-400">
                      VLAN {network.vlanId}
                    </span>
                  )}
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-dark-500">Adres:</span>
                    <span className="font-mono text-primary-400">{network.address || '-'}/{network.prefix || ''}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-dark-500">Maska:</span>
                    <span className="font-mono text-dark-300">{network.mask || '-'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-dark-500">Gateway:</span>
                    <span className="font-mono text-dark-300">{network.gateway || '-'}</span>
                  </div>
                </div>

                {network.notes && (
                  <p className="mt-3 text-sm text-dark-500 line-clamp-2">{network.notes}</p>
                )}

                <div className="mt-4 pt-4 border-t border-dark-700 flex justify-end gap-2">
                  <button
                    onClick={() => { setSelectedNetwork(network); setModalOpen(true) }}
                    className="p-2 rounded-lg hover:bg-primary-500/10 text-dark-400 hover:text-primary-400"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(network)}
                    className="p-2 rounded-lg hover:bg-red-500/10 text-dark-400 hover:text-red-400"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            ))
          )}
        </div>
      )}

      <AnimatePresence>
        {modalOpen && (
          <NetworkModal
            isOpen={modalOpen}
            onClose={() => setModalOpen(false)}
            network={selectedNetwork}
            onSave={loadNetworks}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

export default IPNetworks


