import { useState, useEffect } from 'react'
import { AlertCircle, Loader2 } from 'lucide-react'

export default function CustomerForm({ initialData, onSubmit, onCancel, loading }) {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    postalCode: '',
    accountStatus: 'pending'
  })

  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})

  useEffect(() => {
    if (initialData) {
      setFormData({
        firstName: initialData.firstName || '',
        lastName: initialData.lastName || '',
        email: initialData.email || '',
        phone: initialData.phone || '',
        address: initialData.address || '',
        city: initialData.city || '',
        postalCode: initialData.postalCode || '',
        accountStatus: initialData.accountStatus || 'pending'
      })
    }
  }, [initialData])

  const validate = (data) => {
    const newErrors = {}
    
    if (!data.firstName.trim()) newErrors.firstName = 'First name is required'
    if (!data.lastName.trim()) newErrors.lastName = 'Last name is required'
    
    if (!data.email.trim()) {
      newErrors.email = 'Email is required'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      newErrors.email = 'Invalid email format'
    }

    if (data.phone && !/^\+?[\d\s-]{8,20}$/.test(data.phone)) {
      newErrors.phone = 'Invalid phone format'
    }

    return newErrors
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    
    // Clear error on change if touched
    if (touched[name]) {
      const fieldErrors = validate({ ...formData, [name]: value })
      setErrors(prev => ({ ...prev, [name]: fieldErrors[name] }))
    }
  }

  const handleBlur = (e) => {
    const { name } = e.target
    setTouched(prev => ({ ...prev, [name]: true }))
    const fieldErrors = validate(formData)
    setErrors(prev => ({ ...prev, [name]: fieldErrors[name] }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const validationErrors = validate(formData)
    setErrors(validationErrors)
    setTouched({
      firstName: true,
      lastName: true,
      email: true,
      phone: true
    })

    if (Object.keys(validationErrors).length === 0) {
      onSubmit(formData)
    }
  }

  const inputClasses = (name) => `
    input w-full ${errors[name] && touched[name] ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-primary-200'}
  `

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">First Name *</label>
          <input
            name="firstName"
            value={formData.firstName}
            onChange={handleChange}
            onBlur={handleBlur}
            className={inputClasses('firstName')}
            placeholder="John"
          />
          {errors.firstName && touched.firstName && (
            <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
              <AlertCircle size={12} /> {errors.firstName}
            </p>
          )}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Last Name *</label>
          <input
            name="lastName"
            value={formData.lastName}
            onChange={handleChange}
            onBlur={handleBlur}
            className={inputClasses('lastName')}
            placeholder="Doe"
          />
          {errors.lastName && touched.lastName && (
            <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
              <AlertCircle size={12} /> {errors.lastName}
            </p>
          )}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Email Address *</label>
        <input
          name="email"
          type="email"
          value={formData.email}
          onChange={handleChange}
          onBlur={handleBlur}
          className={inputClasses('email')}
          placeholder="john.doe@example.com"
        />
        {errors.email && touched.email && (
          <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
            <AlertCircle size={12} /> {errors.email}
          </p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
        <input
          name="phone"
          value={formData.phone}
          onChange={handleChange}
          onBlur={handleBlur}
          className={inputClasses('phone')}
          placeholder="+48 123 456 789"
        />
        {errors.phone && touched.phone && (
          <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
            <AlertCircle size={12} /> {errors.phone}
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
          <input
            name="city"
            value={formData.city}
            onChange={handleChange}
            className="input w-full border-gray-300"
            placeholder="Warsaw"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Postal Code</label>
          <input
            name="postalCode"
            value={formData.postalCode}
            onChange={handleChange}
            className="input w-full border-gray-300"
            placeholder="00-001"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
        <textarea
          name="address"
          value={formData.address}
          onChange={handleChange}
          rows="2"
          className="input w-full border-gray-300"
          placeholder="Main St. 123"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Account Status</label>
        <select
          name="accountStatus"
          value={formData.accountStatus}
          onChange={handleChange}
          className="input w-full border-gray-300"
        >
          <option value="pending">Pending</option>
          <option value="active">Active</option>
          <option value="suspended">Suspended</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-primary-600 border border-transparent rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 className="animate-spin -ml-1 mr-2" size={16} />
              Saving...
            </>
          ) : (
            'Save Customer'
          )}
        </button>
      </div>
    </form>
  )
}

