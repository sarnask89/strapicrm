import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Router,
  Plus,
  Search,
  Edit2,
  Trash2,
  Wifi,
  WifiOff,
  X,
  Check,
  AlertCircle,
  Monitor,
  Cpu
} from 'lucide-react'
import { fetchAll, create, update, remove } from '../config/api'

const deviceTypeIcons = {
  PC: Monitor,
  Router: Router,
  ONU: Cpu,
  GPON: Cpu,
  Switch: Router,
  AP: Wifi,
  Dekoder: Monitor,
  Other: Cpu,
}

const statusColors = {
  online: 'bg-green-500/20 text-green-400 border-green-500/30',
  offline: 'bg-red-500/20 text-red-400 border-red-500/30',
  unknown: 'bg-dark-600/20 text-dark-400 border-dark-600/30',
  maintenance: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
}

const statusLabels = {
  online: 'Online',
  offline: 'Offline',
  unknown: 'Nieznany',
  maintenance: 'Serwis',
}

function DeviceModal({ isOpen, onClose, device, onSave, customers }) {
  const [formData, setFormData] = useState({
    deviceId: '',
    hostname: '',
    deviceType: 'PC',
    macAddress: '',
    ipAddress: '',
    status: 'unknown',
    customer: null,
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (device) {
      setFormData({
        deviceId: device.deviceId || '',
        hostname: device.hostname || '',
        deviceType: device.deviceType || 'PC',
        macAddress: device.macAddress || '',
        ipAddress: device.ipAddress || '',
        status: device.status || 'unknown',
        customer: device.customer?.documentId || device.customer || null,
      })
    } else {
      setFormData({
        deviceId: `DEV${Date.now()}`,
        hostname: '',
        deviceType: 'PC',
        macAddress: '',
        ipAddress: '',
        status: 'unknown',
        customer: null,
      })
    }
  }, [device])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const dataToSend = {
        ...formData,
        installationDate: new Date().toISOString().split('T')[0],
      }

      if (device?.documentId) {
        await update('/devices', device.documentId, dataToSend)
      } else {
        await create('/devices', dataToSend)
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
            {device ? 'Edycja urządzenia' : 'Nowe urządzenie'}
          </h2>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-dark-800 text-dark-400 hover:text-white transition-colors">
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
              <label className="block text-sm font-medium text-dark-300 mb-2">ID Urządzenia</label>
              <input
                type="text"
                value={formData.deviceId}
                onChange={(e) => setFormData({ ...formData, deviceId: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-300 mb-2">Typ</label>
              <select
                value={formData.deviceType}
                onChange={(e) => setFormData({ ...formData, deviceType: e.target.value })}
                className="input-field"
              >
                <option value="PC">PC</option>
                <option value="Router">Router</option>
                <option value="ONU">ONU</option>
                <option value="GPON">GPON</option>
                <option value="Switch">Switch</option>
                <option value="AP">Access Point</option>
                <option value="Dekoder">Dekoder</option>
                <option value="Other">Inne</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-dark-300 mb-2">Hostname</label>
            <input
              type="text"
              value={formData.hostname}
              onChange={(e) => setFormData({ ...formData, hostname: e.target.value })}
              className="input-field"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-dark-300 mb-2">MAC Address</label>
              <input
                type="text"
                value={formData.macAddress}
                onChange={(e) => setFormData({ ...formData, macAddress: e.target.value })}
                className="input-field"
                placeholder="AA:BB:CC:DD:EE:FF"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-300 mb-2">IP Address</label>
              <input
                type="text"
                value={formData.ipAddress}
                onChange={(e) => setFormData({ ...formData, ipAddress: e.target.value })}
                className="input-field"
                placeholder="192.168.1.1"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-dark-300 mb-2">Status</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="input-field"
              >
                <option value="unknown">Nieznany</option>
                <option value="online">Online</option>
                <option value="offline">Offline</option>
                <option value="maintenance">Serwis</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-300 mb-2">Klient</label>
              <select
                value={formData.customer || ''}
                onChange={(e) => setFormData({ ...formData, customer: e.target.value || null })}
                className="input-field"
              >
                <option value="">-- Brak --</option>
                {customers.map((c) => (
                  <option key={c.documentId} value={c.documentId}>
                    {c.firstName} {c.lastName}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button type="button" onClick={onClose} className="btn-outline">
              Anuluj
            </button>
            <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
              {loading ? <span className="animate-spin">⏳</span> : <Check className="w-4 h-4" />}
              {device ? 'Zapisz' : 'Utwórz'}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  )
}

function Devices() {
  const [devices, setDevices] = useState([])
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [selectedDevice, setSelectedDevice] = useState(null)

  const loadData = async () => {
    try {
      setLoading(true)
      const [devicesRes, customersRes] = await Promise.all([
        fetchAll('/devices', { 'pagination[pageSize]': 100, 'populate': 'customer' }),
        fetchAll('/customers', { 'pagination[pageSize]': 200 }),
      ])
      setDevices(devicesRes.data || [])
      setCustomers(customersRes.data || [])
      setError(null)
    } catch (err) {
      console.error('Error:', err)
      setError('Nie można załadować danych')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleDelete = async (device) => {
    if (!confirm(`Czy na pewno chcesz usunąć urządzenie ${device.hostname || device.deviceId}?`)) return
    try {
      await remove('/devices', device.documentId)
      loadData()
    } catch (err) {
      alert('Błąd usuwania')
    }
  }

  const filteredDevices = devices.filter((d) => {
    const s = search.toLowerCase()
    return (
      d.hostname?.toLowerCase().includes(s) ||
      d.deviceId?.toLowerCase().includes(s) ||
      d.macAddress?.toLowerCase().includes(s) ||
      d.ipAddress?.includes(search)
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
            placeholder="Szukaj urządzeń..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-12"
          />
        </div>
        <button
          onClick={() => {
            setSelectedDevice(null)
            setModalOpen(true)
          }}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Nowe urządzenie
        </button>
      </div>

      {error && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex items-center gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400"
        >
          <AlertCircle className="w-5 h-5" />
          <span>{error}</span>
        </motion.div>
      )}

      {/* Grid */}
      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full mx-auto" />
          <p className="mt-4 text-dark-400">Ładowanie...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredDevices.length === 0 ? (
            <div className="col-span-full text-center py-12 text-dark-500">
              {search ? 'Brak wyników' : 'Brak urządzeń'}
            </div>
          ) : (
            filteredDevices.map((device, idx) => {
              const Icon = deviceTypeIcons[device.deviceType] || Cpu
              return (
                <motion.div
                  key={device.documentId || device.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="glass-card p-5 card-hover"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`p-3 rounded-xl ${device.status === 'online' ? 'bg-green-500/10' : 'bg-dark-800'}`}>
                        <Icon className={`w-6 h-6 ${device.status === 'online' ? 'text-green-400' : 'text-dark-400'}`} />
                      </div>
                      <div>
                        <h3 className="font-medium text-white">{device.hostname || device.deviceId}</h3>
                        <p className="text-sm text-dark-500">{device.deviceType}</p>
                      </div>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs border ${statusColors[device.status] || statusColors.unknown}`}>
                      {statusLabels[device.status] || device.status}
                    </span>
                  </div>

                  <div className="mt-4 space-y-2 text-sm">
                    {device.ipAddress && (
                      <div className="flex justify-between">
                        <span className="text-dark-500">IP:</span>
                        <span className="text-dark-200 font-mono">{device.ipAddress}</span>
                      </div>
                    )}
                    {device.macAddress && (
                      <div className="flex justify-between">
                        <span className="text-dark-500">MAC:</span>
                        <span className="text-dark-200 font-mono text-xs">{device.macAddress}</span>
                      </div>
                    )}
                    {device.customer && (
                      <div className="flex justify-between">
                        <span className="text-dark-500">Klient:</span>
                        <span className="text-primary-400">
                          {device.customer.firstName} {device.customer.lastName}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="mt-4 pt-4 border-t border-dark-700 flex justify-end gap-2">
                    <button
                      onClick={() => {
                        setSelectedDevice(device)
                        setModalOpen(true)
                      }}
                      className="p-2 rounded-lg hover:bg-primary-500/10 text-dark-400 hover:text-primary-400 transition-colors"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(device)}
                      className="p-2 rounded-lg hover:bg-red-500/10 text-dark-400 hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              )
            })
          )}
        </div>
      )}

      <AnimatePresence>
        {modalOpen && (
          <DeviceModal
            isOpen={modalOpen}
            onClose={() => setModalOpen(false)}
            device={selectedDevice}
            onSave={loadData}
            customers={customers}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

export default Devices











