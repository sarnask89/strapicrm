import { useEffect, useState } from 'react'
import api from '../config/api'
import { Server, Search, Plus, Edit2, Trash2, Wifi, WifiOff, AlertTriangle } from 'lucide-react'
import Modal from '../components/Modal'
import DeviceForm from '../components/DeviceForm'

export default function Devices() {
  const [devices, setDevices] = useState([])
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingDevice, setEditingDevice] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [notification, setNotification] = useState(null)

  useEffect(() => {
    fetchDevices()
    fetchCustomers()
  }, [])

  const fetchDevices = async () => {
    try {
      const response = await api.get('/devices?populate=*&sort=createdAt:desc')
      setDevices(response.data.data || [])
    } catch (error) {
      console.error('Error fetching devices:', error)
      showNotification('error', 'Failed to fetch devices')
    } finally {
      setLoading(false)
    }
  }

  const fetchCustomers = async () => {
    try {
      const response = await api.get('/customers?fields[0]=firstName&fields[1]=lastName&fields[2]=customerId')
      setCustomers(response.data.data || [])
    } catch (error) {
      console.error('Error fetching customers:', error)
    }
  }

  const showNotification = (type, message) => {
    setNotification({ type, message })
    setTimeout(() => setNotification(null), 5000)
  }

  const handleAdd = () => {
    setEditingDevice(null)
    setIsModalOpen(true)
  }

  const handleEdit = (device) => {
    setEditingDevice({
      id: device.id,
      ...device.attributes
    })
    setIsModalOpen(true)
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this device?')) return
    try {
      await api.delete(`/devices/${id}`)
      showNotification('success', 'Device deleted successfully')
      fetchDevices()
    } catch (error) {
      showNotification('error', 'Failed to delete device')
    }
  }

  const handleSubmit = async (formData) => {
    setSubmitting(true)
    try {
      if (editingDevice) {
        await api.put(`/devices/${editingDevice.id}`, { data: formData })
        showNotification('success', 'Device updated successfully')
      } else {
        await api.post('/devices', { data: formData })
        showNotification('success', 'Device created successfully')
      }
      setIsModalOpen(false)
      fetchDevices()
    } catch (error) {
      showNotification('error', 'Failed to save device')
    } finally {
      setSubmitting(false)
    }
  }

  const filteredDevices = devices.filter((device) => {
    const search = searchTerm.toLowerCase()
    const attrs = device.attributes || {}
    const matchesSearch = 
      attrs.deviceId?.toLowerCase().includes(search) ||
      attrs.hostname?.toLowerCase().includes(search) ||
      attrs.ipAddress?.toLowerCase().includes(search) ||
      attrs.macAddress?.toLowerCase().includes(search)
    
    const matchesStatus = statusFilter === 'all' || attrs.status === statusFilter
    
    return matchesSearch && matchesStatus
  })

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        <div className="text-gray-500">Loading devices...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {notification && (
        <div className={`fixed top-4 right-4 z-[60] p-4 rounded-lg shadow-lg flex items-center gap-3 ${
          notification.type === 'success' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
        }`}>
          <p className="font-medium">{notification.message}</p>
        </div>
      )}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Devices</h1>
          <p className="text-gray-500 mt-1">Monitor and manage network equipment</p>
        </div>
        <button onClick={handleAdd} className="btn-primary flex items-center gap-2">
          <Plus size={20} />
          Add Device
        </button>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Search by ID, hostname, IP or MAC..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input pl-10 w-full"
          />
        </div>
        <select 
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input md:w-48"
        >
          <option value="all">All Statuses</option>
          <option value="online">Online</option>
          <option value="offline">Offline</option>
          <option value="maintenance">Maintenance</option>
        </select>
      </div>

      <div className="card p-0 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="px-6 py-4 text-xs font-semibold text-gray-600 uppercase">Device</th>
              <th className="px-6 py-4 text-xs font-semibold text-gray-600 uppercase">Network</th>
              <th className="px-6 py-4 text-xs font-semibold text-gray-600 uppercase">Owner</th>
              <th className="px-6 py-4 text-xs font-semibold text-gray-600 uppercase">Status</th>
              <th className="px-6 py-4 text-xs font-semibold text-gray-600 uppercase text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filteredDevices.length === 0 ? (
              <tr>
                <td colSpan="5" className="px-6 py-12 text-center text-gray-500">
                  No devices found matching your criteria.
                </td>
              </tr>
            ) : (
              filteredDevices.map((device) => {
                const attrs = device.attributes || {}
                const customer = attrs.customer?.data?.attributes
                return (
                  <tr key={device.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${
                          attrs.status === 'online' ? 'bg-green-100 text-green-600' : 
                          attrs.status === 'offline' ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-600'
                        }`}>
                          <Server size={20} />
                        </div>
                        <div>
                          <div className="font-semibold text-gray-900">{attrs.hostname || attrs.deviceId}</div>
                          <div className="text-xs text-gray-500">{attrs.deviceType}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900 font-mono">{attrs.ipAddress || '-'}</div>
                      <div className="text-xs text-gray-500 font-mono">{attrs.macAddress || '-'}</div>
                    </td>
                    <td className="px-6 py-4">
                      {customer ? (
                        <div className="text-sm">
                          <div className="font-medium text-gray-900">{customer.firstName} {customer.lastName}</div>
                          <div className="text-xs text-gray-500">{customer.customerId}</div>
                        </div>
                      ) : <span className="text-gray-400 text-sm">Unassigned</span>}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5">
                        {attrs.status === 'online' ? <Wifi size={14} className="text-green-500" /> : 
                         attrs.status === 'offline' ? <WifiOff size={14} className="text-red-500" /> : 
                         <AlertTriangle size={14} className="text-yellow-500" />}
                        <span className={`text-xs font-medium capitalize ${
                          attrs.status === 'online' ? 'text-green-700' : 
                          attrs.status === 'offline' ? 'text-red-700' : 'text-yellow-700'
                        }`}>
                          {attrs.status}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button onClick={() => handleEdit(device)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg">
                          <Edit2 size={18} />
                        </button>
                        <button onClick={() => handleDelete(device.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg">
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={editingDevice ? 'Edit Device' : 'Add New Device'}
      >
        <DeviceForm 
          initialData={editingDevice}
          customers={customers}
          onSubmit={handleSubmit}
          onCancel={() => setIsModalOpen(false)}
          loading={submitting}
        />
      </Modal>
    </div>
  )
}

