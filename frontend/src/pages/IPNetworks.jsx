import { useEffect, useState } from 'react'
import api from '../config/api'
import { Network, Search, Plus, Edit2, Trash2, Globe } from 'lucide-react'
import Modal from '../components/Modal'

export default function IPNetworks() {
  const [networks, setNetworks] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [notification, setNotification] = useState(null)

  useEffect(() => {
    fetchNetworks()
  }, [])

  const fetchNetworks = async () => {
    try {
      const response = await api.get('/ip-networks?populate=*&sort=createdAt:desc')
      setNetworks(response.data.data || [])
    } catch (error) {
      console.error('Error fetching networks:', error)
      showNotification('error', 'Failed to fetch networks')
    } finally {
      setLoading(false)
    }
  }

  const showNotification = (type, message) => {
    setNotification({ type, message })
    setTimeout(() => setNotification(null), 5000)
  }

  const filteredNetworks = networks.filter((network) => {
    const search = searchTerm.toLowerCase()
    const attrs = network.attributes || {}
    return (
      attrs.networkAddress?.toLowerCase().includes(search) ||
      attrs.description?.toLowerCase().includes(search) ||
      attrs.vlanId?.toString().includes(search)
    )
  })

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        <div className="text-gray-500">Loading networks...</div>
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
          <h1 className="text-3xl font-bold text-gray-900">IP Networks</h1>
          <p className="text-gray-500 mt-1">Manage subnets and VLANs</p>
        </div>
        <button onClick={() => setIsModalOpen(true)} className="btn-primary flex items-center gap-2">
          <Plus size={20} />
          Add Network
        </button>
      </div>

      <div className="card">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Search by address, description or VLAN..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input pl-10 w-full"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredNetworks.length === 0 ? (
          <div className="col-span-full card text-center py-12 text-gray-500">
            No networks found.
          </div>
        ) : (
          filteredNetworks.map((network) => {
            const attrs = network.attributes || {}
            return (
              <div key={network.id} className="card hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className="bg-blue-100 p-2 rounded-lg text-blue-600">
                    <Network size={24} />
                  </div>
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                    attrs.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                  }`}>
                    {attrs.status}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-1">{attrs.networkAddress}</h3>
                <p className="text-sm text-gray-500 font-mono mb-4">Mask: {attrs.subnetMask}</p>
                <div className="space-y-2 mb-6">
                  <div className="flex items-center justify-between text-sm text-gray-600">
                    <span>VLAN ID:</span>
                    <span className="font-semibold">{attrs.vlanId || 'N/A'}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm text-gray-600">
                    <span>Gateway:</span>
                    <span className="font-semibold font-mono text-xs">{attrs.gateway || '-'}</span>
                  </div>
                </div>
                <p className="text-sm text-gray-600 mb-6 line-clamp-2 italic">
                  {attrs.description || 'No description provided.'}
                </p>
                <div className="flex justify-end gap-2 pt-4 border-t border-gray-100">
                  <button className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg">
                    <Edit2 size={18} />
                  </button>
                  <button className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg">
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}


