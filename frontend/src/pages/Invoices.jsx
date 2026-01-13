import { useEffect, useState } from 'react'
import api from '../config/api'
import { FileText } from 'lucide-react'

export default function Invoices() {
  const [invoices, setInvoices] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchInvoices()
  }, [])

  const fetchInvoices = async () => {
    try {
      const response = await api.get('/invoices?populate=*')
      setInvoices(response.data.data || [])
    } catch (error) {
      console.error('Error fetching invoices:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="text-center py-8">Loading invoices...</div>
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Invoices</h1>
      <div className="card">
        {invoices.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            No invoices found. Configure API permissions in Strapi admin panel.
          </div>
        ) : (
          <div className="space-y-4">
            {invoices.map((invoice) => {
              const attrs = invoice.attributes || {}
              return (
                <div key={invoice.id} className="border-b border-gray-200 pb-4 last:border-0">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium">Invoice #{attrs.invoiceNumber}</h3>
                      <p className="text-sm text-gray-500">{attrs.issueDate}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">{attrs.totalAmount} {attrs.currency}</p>
                      <p className="text-sm text-gray-500">{attrs.status}</p>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

