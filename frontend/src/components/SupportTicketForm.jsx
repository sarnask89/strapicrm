import { useState, useEffect } from 'react'
import { AlertCircle, Loader2 } from 'lucide-react'

export default function SupportTicketForm({ initialData, customers, onSubmit, onCancel, loading }) {
  const [formData, setFormData] = useState({
    ticketNumber: '',
    subject: '',
    description: '',
    priority: 'medium',
    customer: ''
  })

  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (initialData) {
      setFormData({
        ticketNumber: initialData.ticketNumber || '',
        subject: initialData.subject || '',
        description: initialData.description || '',
        priority: initialData.priority || 'medium',
        customer: initialData.customer?.data?.id || ''
      })
    } else {
      // Auto-generate ticket number for new tickets
      setFormData(prev => ({
        ...prev,
        ticketNumber: `TICKET-${Math.floor(Math.random() * 1000000).toString().padStart(6, '0')}`
      }))
    }
  }, [initialData])

  const validate = (data) => {
    const newErrors = {}
    if (!data.ticketNumber.trim()) newErrors.ticketNumber = 'Ticket number is required'
    if (!data.subject.trim()) newErrors.subject = 'Subject is required'
    if (!data.description.trim()) newErrors.description = 'Description is required'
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
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Ticket Number *</label>
        <input
          name="ticketNumber"
          value={formData.ticketNumber}
          onChange={handleChange}
          readOnly={!initialData} // Only editable on edit if needed
          className={`input w-full ${errors.ticketNumber ? 'border-red-500' : 'border-gray-300'} bg-gray-50`}
        />
        {errors.ticketNumber && <p className="mt-1 text-xs text-red-500">{errors.ticketNumber}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Subject *</label>
        <input
          name="subject"
          value={formData.subject}
          onChange={handleChange}
          className={`input w-full ${errors.subject ? 'border-red-500' : 'border-gray-300'}`}
          placeholder="e.g., Connection issues in Building A"
        />
        {errors.subject && <p className="mt-1 text-xs text-red-500">{errors.subject}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
          <select
            name="priority"
            value={formData.priority}
            onChange={handleChange}
            className="input w-full border-gray-300"
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </select>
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
                {c.attributes.firstName} {c.attributes.lastName}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          rows="4"
          className={`input w-full ${errors.description ? 'border-red-500' : 'border-gray-300'}`}
          placeholder="Provide details about the issue..."
        />
        {errors.description && <p className="mt-1 text-xs text-red-500">{errors.description}</p>}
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
          Save Ticket
        </button>
      </div>
    </form>
  )
}

