import { useState, useEffect } from 'react'
import { AlertCircle, Loader2 } from 'lucide-react'

export default function DeviceForm({ initialData, customers, onSubmit, onCancel, loading }) {
  const [formData, setFormData] = useState({
    deviceId: '',
    hostname: '',
    deviceType: 'Router',
    macAddress: '',
    ipAddress: '',
    location: '',
    status: 'online',
    customer: ''
  })

  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (initialData) {
      setFormData({
        deviceId: initialData.deviceId || '',
        hostname: initialData.hostname || '',
        deviceType: initialData.deviceType || 'Router',
        macAddress: initialData.macAddress || '',
        ipAddress: initialData.ipAddress || '',
        location: initialData.location || '',
        status: initialData.status || 'online',
        customer: initialData.customer?.data?.id || ''
      })
    }
  }, [initialData])

  const validate = (data) => {
    const newErrors = {}
    if (!data.deviceId.trim()) newErrors.deviceId = 'Device ID is required'
    if (data.macAddress && !/^([0-9A-Fa-f]{2}[:-]){5}([0-9A-Fa-f]{2})$/.test(data.macAddress)) {
      newErrors.macAddress = 'Invalid MAC address format'
    }
    if (data.ipAddress && !/^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$/.test(data.ipAddress)) {
      newErrors.ipAddress = 'Invalid IP address format'
    }
    return newErrors
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const validationErrors = validate(formData)
    setErrors(validationErrors)

    if (Object.keys(validationErrors).length === 0) {
      onSubmit(formData)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Device ID *</label>
          <input
            name="deviceId"
            value={formData.deviceId}
            onChange={handleChange}
            className={`input w-full ${errors.deviceId ? 'border-red-500' : 'border-gray-300'}`}
            placeholder="DEV-001"
          />
          {errors.deviceId && <p className="mt-1 text-xs text-red-500">{errors.deviceId}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Hostname</label>
          <input
            name="hostname"
            value={formData.hostname}
            onChange={handleChange}
            className="input w-full border-gray-300"
            placeholder="router-main"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Device Type</label>
          <select
            name="deviceType"
            value={formData.deviceType}
            onChange={handleChange}
            className="input w-full border-gray-300"
          >
            <option value="PC">PC</option>
            <option value="Router">Router</option>
            <option value="Dekoder">Dekoder</option>
            <option value="GPON">GPON</option>
            <option value="Switch">Switch</option>
            <option value="Access Point">Access Point</option>
            <option value="Other">Other</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
          <select
            name="status"
            value={formData.status}
            onChange={handleChange}
            className="input w-full border-gray-300"
          >
            <option value="online">Online</option>
            <option value="offline">Offline</option>
            <option value="maintenance">Maintenance</option>
            <option value="unknown">Unknown</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">MAC Address</label>
          <input
            name="macAddress"
            value={formData.macAddress}
            onChange={handleChange}
            className={`input w-full ${errors.macAddress ? 'border-red-500' : 'border-gray-300'}`}
            placeholder="00:1A:2B:3C:4D:5E"
          />
          {errors.macAddress && <p className="mt-1 text-xs text-red-500">{errors.macAddress}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">IP Address</label>
          <input
            name="ipAddress"
            value={formData.ipAddress}
            onChange={handleChange}
            className={`input w-full ${errors.ipAddress ? 'border-red-500' : 'border-gray-300'}`}
            placeholder="192.168.1.1"
          />
          {errors.ipAddress && <p className="mt-1 text-xs text-red-500">{errors.ipAddress}</p>}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Customer</label>
        <select
          name="customer"
          value={formData.customer}
          onChange={handleChange}
          className="input w-full border-gray-300"
        >
          <option value="">Select a customer</option>
          {customers.map(c => (
            <option key={c.id} value={c.id}>
              {c.attributes.firstName} {c.attributes.lastName} ({c.attributes.customerId})
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
        <input
          name="location"
          value={formData.location}
          onChange={handleChange}
          className="input w-full border-gray-300"
          placeholder="Building A, Room 101"
        />
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-primary-600 border border-transparent rounded-md hover:bg-primary-700 disabled:opacity-50"
        >
          {loading ? <Loader2 className="animate-spin mr-2" size={16} /> : null}
          Save Device
        </button>
      </div>
    </form>
  )
}

