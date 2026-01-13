import { useEffect, useState } from 'react'
import api from '../config/api'
import { Users, Search, Plus, Edit2, Trash2, Eye, AlertCircle, CheckCircle2 } from 'lucide-react'
import Modal from '../components/Modal'
import CustomerForm from '../components/CustomerForm'

export default function Customers() {
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingCustomer, setEditingCustomer] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [notification, setNotification] = useState(null)

  useEffect(() => {
    fetchCustomers()
  }, [])

  const fetchCustomers = async () => {
    try {
      const response = await api.get('/customers?populate=*&sort=createdAt:desc')
      setCustomers(response.data.data || [])
    } catch (error) {
      console.error('Error fetching customers:', error)
      showNotification('error', 'Failed to fetch customers. Check API permissions.')
    } finally {
      setLoading(false)
    }
  }

  const showNotification = (type, message) => {
    setNotification({ type, message })
    setTimeout(() => setNotification(null), 5000)
  }

  const handleAdd = () => {
    setEditingCustomer(null)
    setIsModalOpen(true)
  }

  const handleEdit = (customer) => {
    setEditingCustomer({
      id: customer.id,
      ...customer.attributes
    })
    setIsModalOpen(true)
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this customer?')) return

    try {
      await api.delete(`/customers/${id}`)
      showNotification('success', 'Customer deleted successfully')
      fetchCustomers()
    } catch (error) {
      console.error('Error deleting customer:', error)
      showNotification('error', 'Failed to delete customer')
    }
  }

  const handleSubmit = async (formData) => {
    setSubmitting(true)
    try {
      if (editingCustomer) {
        await api.put(`/customers/${editingCustomer.id}`, { data: formData })
        showNotification('success', 'Customer updated successfully')
      } else {
        await api.post('/customers', { data: formData })
        showNotification('success', 'Customer created successfully')
      }
      setIsModalOpen(false)
      fetchCustomers()
    } catch (error) {
      console.error('Error saving customer:', error)
      showNotification('error', error.response?.data?.error?.message || 'Failed to save customer')
    } finally {
      setSubmitting(false)
    }
  }

  const filteredCustomers = customers.filter((customer) => {
    const search = searchTerm.toLowerCase()
    const attrs = customer.attributes || {}
    return (
      attrs.firstName?.toLowerCase().includes(search) ||
      attrs.lastName?.toLowerCase().includes(search) ||
      attrs.email?.toLowerCase().includes(search) ||
      attrs.customerId?.toLowerCase().includes(search)
    )
  })

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        <div className="text-gray-500">Loading customers...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Notifications */}
      {notification && (
        <div className={`fixed top-4 right-4 z-[60] p-4 rounded-lg shadow-lg flex items-center gap-3 animate-in fade-in slide-in-from-top-4 ${
          notification.type === 'success' ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-red-50 text-red-800 border border-red-200'
        }`}>
          {notification.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
          <p className="font-medium">{notification.message}</p>
        </div>
      )}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Customers</h1>
          <p className="text-gray-500 mt-1">Manage your ISP clients and their accounts</p>
        </div>
        <button 
          onClick={handleAdd}
          className="btn-primary flex items-center gap-2 shadow-sm hover:shadow-md transition-all"
        >
          <Plus size={20} />
          Add Customer
        </button>
      </div>

      {/* Search & Filters */}
      <div className="card shadow-sm border border-gray-100">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Search by name, email, or customer ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input pl-10 w-full"
          />
        </div>
      </div>

      {/* Customers Table */}
      <div className="card overflow-hidden shadow-sm border border-gray-100 p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-6 py-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Name</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Contact Info</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-600 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan="4" className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center gap-2 text-gray-500">
                      <Users size={48} className="text-gray-200" />
                      <p className="text-lg font-medium">No customers found</p>
                      <p className="text-sm">
                        {customers.length === 0
                          ? 'Try adding your first customer or check API permissions.'
                          : 'Try adjusting your search filters.'}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((customer) => {
                  const attrs = customer.attributes || {}
                  return (
                    <tr key={customer.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="font-semibold text-gray-900">
                          {attrs.firstName} {attrs.lastName}
                        </div>
                        <div className="text-xs text-gray-500 mt-0.5">ID: {attrs.customerId || '-'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{attrs.email}</div>
                        <div className="text-xs text-gray-500 mt-0.5">{attrs.phone || 'No phone'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2.5 py-1 text-xs font-medium rounded-full ${
                            attrs.accountStatus === 'active'
                              ? 'bg-green-100 text-green-700 border border-green-200'
                              : attrs.accountStatus === 'suspended'
                              ? 'bg-red-100 text-red-700 border border-red-200'
                              : 'bg-yellow-100 text-yellow-700 border border-yellow-200'
                          }`}
                        >
                          {attrs.accountStatus || 'pending'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex justify-end items-center gap-2">
                          <button 
                            onClick={() => handleEdit(customer)}
                            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Edit"
                          >
                            <Edit2 size={18} />
                          </button>
                          <button 
                            className="p-1.5 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                            title="View Details"
                          >
                            <Eye size={18} />
                          </button>
                          <button 
                            onClick={() => handleDelete(customer.id)}
                            className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete"
                          >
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
      </div>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={editingCustomer ? 'Edit Customer' : 'Add New Customer'}
      >
        <CustomerForm 
          initialData={editingCustomer}
          onSubmit={handleSubmit}
          onCancel={() => setIsModalOpen(false)}
          loading={submitting}
        />
      </Modal>
    </div>
  )
}

