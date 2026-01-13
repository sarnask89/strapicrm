import { useEffect, useState } from 'react'
import api from '../config/api'
import { CreditCard } from 'lucide-react'

export default function Subscriptions() {
  const [subscriptions, setSubscriptions] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchSubscriptions()
  }, [])

  const fetchSubscriptions = async () => {
    try {
      const response = await api.get('/subscriptions?populate=*')
      setSubscriptions(response.data.data || [])
    } catch (error) {
      console.error('Error fetching subscriptions:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="text-center py-8">Loading subscriptions...</div>
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Subscriptions</h1>
      <div className="card">
        {subscriptions.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            No subscriptions found. Configure API permissions in Strapi admin panel.
          </div>
        ) : (
          <div className="space-y-4">
            {subscriptions.map((sub) => {
              const attrs = sub.attributes || {}
              return (
                <div key={sub.id} className="border-b border-gray-200 pb-4 last:border-0">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium">{attrs.planName}</h3>
                      <p className="text-sm text-gray-500">
                        {attrs.bandwidthDown}Mbps / {attrs.bandwidthUp}Mbps • {attrs.billingCycle}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">{attrs.price} {attrs.currency}</p>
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

