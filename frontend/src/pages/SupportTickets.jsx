import { useEffect, useState } from 'react'
import api from '../config/api'
import { MessageSquare, Search, Plus, Edit2, Trash2, CheckCircle, Clock, AlertCircle } from 'lucide-react'
import Modal from '../components/Modal'
import SupportTicketForm from '../components/SupportTicketForm'

export default function SupportTickets() {
  const [tickets, setTickets] = useState([])
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [priorityFilter, setPriorityFilter] = useState('all')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingTicket, setEditingTicket] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [notification, setNotification] = useState(null)

  useEffect(() => {
    fetchTickets()
    fetchCustomers()
  }, [])

  const fetchTickets = async () => {
    try {
      const response = await api.get('/support-tickets?populate=*&sort=createdAt:desc')
      setTickets(response.data.data || [])
    } catch (error) {
      console.error('Error fetching tickets:', error)
      showNotification('error', 'Failed to fetch tickets')
    } finally {
      setLoading(false)
    }
  }

  const fetchCustomers = async () => {
    try {
      const response = await api.get('/customers?fields[0]=firstName&fields[1]=lastName')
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
    setEditingTicket(null)
    setIsModalOpen(true)
  }

  const handleEdit = (ticket) => {
    setEditingTicket({
      id: ticket.id,
      ...ticket.attributes
    })
    setIsModalOpen(true)
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this ticket?')) return
    try {
      await api.delete(`/support-tickets/${id}`)
      showNotification('success', 'Ticket deleted successfully')
      fetchTickets()
    } catch (error) {
      showNotification('error', 'Failed to delete ticket')
    }
  }

  const handleResolve = async (id) => {
    try {
      await api.put(`/support-tickets/${id}`, { data: { resolvedAt: new Date() } })
      showNotification('success', 'Ticket marked as resolved')
      fetchTickets()
    } catch (error) {
      showNotification('error', 'Failed to resolve ticket')
    }
  }

  const handleSubmit = async (formData) => {
    setSubmitting(true)
    try {
      if (editingTicket) {
        await api.put(`/support-tickets/${editingTicket.id}`, { data: formData })
        showNotification('success', 'Ticket updated successfully')
      } else {
        await api.post('/support-tickets', { data: formData })
        showNotification('success', 'Ticket created successfully')
      }
      setIsModalOpen(false)
      fetchTickets()
    } catch (error) {
      showNotification('error', 'Failed to save ticket')
    } finally {
      setSubmitting(false)
    }
  }

  const filteredTickets = tickets.filter((ticket) => {
    const search = searchTerm.toLowerCase()
    const attrs = ticket.attributes || {}
    const matchesSearch = 
      attrs.subject?.toLowerCase().includes(search) ||
      attrs.ticketNumber?.toLowerCase().includes(search) ||
      attrs.description?.toLowerCase().includes(search)
    
    const matchesPriority = priorityFilter === 'all' || attrs.priority === priorityFilter
    
    return matchesSearch && matchesPriority
  })

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        <div className="text-gray-500">Loading support tickets...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {notification && (
        <div className={`fixed top-4 right-4 z-[60] p-4 rounded-lg shadow-lg ${
          notification.type === 'success' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
        }`}>
          <p className="font-medium">{notification.message}</p>
        </div>
      )}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Support Tickets</h1>
          <p className="text-gray-500 mt-1">Helpdesk and customer support issues</p>
        </div>
        <button onClick={handleAdd} className="btn-primary flex items-center gap-2">
          <Plus size={20} />
          New Ticket
        </button>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Search tickets by number, subject or content..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input pl-10 w-full"
          />
        </div>
        <select 
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="input md:w-48"
        >
          <option value="all">All Priorities</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="urgent">Urgent</option>
        </select>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {filteredTickets.length === 0 ? (
          <div className="card text-center py-12 text-gray-500">
            No support tickets found matching your search.
          </div>
        ) : (
          filteredTickets.map((ticket) => {
            const attrs = ticket.attributes || {}
            const customer = attrs.customer?.data?.attributes
            const isResolved = !!attrs.resolvedAt

            return (
              <div key={ticket.id} className={`card border-l-4 ${
                attrs.priority === 'urgent' ? 'border-l-red-500' :
                attrs.priority === 'high' ? 'border-l-orange-500' :
                attrs.priority === 'medium' ? 'border-l-blue-500' : 'border-l-gray-300'
              }`}>
                <div className="flex flex-col md:flex-row justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-mono text-gray-400">{attrs.ticketNumber}</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        attrs.priority === 'urgent' ? 'bg-red-100 text-red-700' :
                        attrs.priority === 'high' ? 'bg-orange-100 text-orange-700' :
                        attrs.priority === 'medium' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'
                      }`}>
                        {attrs.priority}
                      </span>
                      {isResolved && (
                        <span className="flex items-center gap-1 text-[10px] font-bold uppercase text-green-600 bg-green-50 px-2 py-0.5 rounded">
                          <CheckCircle size={10} /> Resolved
                        </span>
                      )}
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">{attrs.subject}</h3>
                    <p className="text-sm text-gray-600 line-clamp-2 mb-3">{attrs.description}</p>
                    <div className="flex items-center gap-4 text-xs text-gray-500">
                      <div className="flex items-center gap-1">
                        <Clock size={12} />
                        {new Date(attrs.createdAt).toLocaleDateString()}
                      </div>
                      {customer && (
                        <div className="flex items-center gap-1">
                          <Plus size={12} className="rotate-45" />
                          {customer.firstName} {customer.lastName}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex md:flex-col justify-end gap-2 shrink-0">
                    {!isResolved && (
                      <button 
                        onClick={() => handleResolve(ticket.id)}
                        className="btn-secondary text-xs py-1.5 flex items-center gap-1.5 border-green-200 text-green-700 hover:bg-green-50"
                      >
                        <CheckCircle size={14} /> Mark Resolved
                      </button>
                    )}
                    <div className="flex gap-2">
                      <button 
                        onClick={() => handleEdit(ticket)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Edit"
                      >
                        <Edit2 size={18} />
                      </button>
                      <button 
                        onClick={() => handleDelete(ticket.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )
          })
        )}
      </div>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={editingTicket ? 'Edit Ticket' : 'Create New Ticket'}
      >
        <SupportTicketForm 
          initialData={editingTicket}
          customers={customers}
          onSubmit={handleSubmit}
          onCancel={() => setIsModalOpen(false)}
          loading={submitting}
        />
      </Modal>
    </div>
  )
}

