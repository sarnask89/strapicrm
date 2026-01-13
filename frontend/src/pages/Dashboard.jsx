import { useEffect, useState } from 'react'
import api from '../config/api'
import { 
  Users, Server, CreditCard, FileText, TrendingUp, AlertCircle, 
  CheckCircle2, Clock, XCircle, LifeBuoy 
} from 'lucide-react'
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, 
  ResponsiveContainer, PieChart, Pie, Cell, Legend 
} from 'recharts'

export default function Dashboard() {
  const [stats, setStats] = useState({
    customers: { total: 0, active: 0 },
    devices: { total: 0, online: 0 },
    subscriptions: { total: 0 },
    invoices: { total: 0, paid: 0, unpaid: 0, revenue: 0 },
    tickets: { total: 0, open: 0, urgent: 0 },
    recentCustomers: [],
    recentTickets: []
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [
          totalCustomers, 
          activeCustomers, 
          totalDevices, 
          onlineDevices,
          totalInvoices,
          paidInvoices,
          unpaidInvoices,
          totalTickets,
          openTickets,
          urgentTickets,
          recentCustomers,
          recentTickets
        ] = await Promise.all([
          api.get('/customers?pagination[pageSize]=1'),
          api.get('/customers?filters[accountStatus][$eq]=active&pagination[pageSize]=1'),
          api.get('/devices?pagination[pageSize]=1'),
          api.get('/devices?filters[status][$eq]=online&pagination[pageSize]=1'),
          api.get('/invoices?pagination[pageSize]=100'),
          api.get('/invoices?filters[status][$eq]=paid&pagination[pageSize]=1'),
          api.get('/invoices?filters[status][$ne]=paid&pagination[pageSize]=1'),
          api.get('/support-tickets?pagination[pageSize]=1'),
          api.get('/support-tickets?filters[resolvedAt][$null]=true&pagination[pageSize]=1'),
          api.get('/support-tickets?filters[priority][$eq]=urgent&filters[resolvedAt][$null]=true&pagination[pageSize]=1'),
          api.get('/customers?sort=createdAt:desc&pagination[pageSize]=5'),
          api.get('/support-tickets?sort=createdAt:desc&populate=*&pagination[pageSize]=5')
        ])

        // Calculate revenue from invoices
        const revenue = totalInvoices.data.data
          .filter(inv => inv.attributes.status === 'paid')
          .reduce((sum, inv) => sum + (inv.attributes.totalAmount || inv.attributes.amount || 0), 0)

        setStats({
          customers: {
            total: totalCustomers.data.meta?.pagination?.total || 0,
            active: activeCustomers.data.meta?.pagination?.total || 0
          },
          devices: {
            total: totalDevices.data.meta?.pagination?.total || 0,
            online: onlineDevices.data.meta?.pagination?.total || 0
          },
          subscriptions: {
            total: 0
          },
          invoices: {
            total: totalInvoices.data.meta?.pagination?.total || 0,
            paid: paidInvoices.data.meta?.pagination?.total || 0,
            unpaid: unpaidInvoices.data.meta?.pagination?.total || 0,
            revenue: revenue
          },
          tickets: {
            total: totalTickets.data.meta?.pagination?.total || 0,
            open: openTickets.data.meta?.pagination?.total || 0,
            urgent: urgentTickets.data.meta?.pagination?.total || 0
          },
          recentCustomers: recentCustomers.data.data || [],
          recentTickets: recentTickets.data.data || []
        })
      } catch (error) {
        console.error('Error fetching stats:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchStats()
  }, [])

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6']

  const customerData = [
    { name: 'Active', value: stats.customers.active },
    { name: 'Inactive', value: stats.customers.total - stats.customers.active },
  ]

  const invoiceData = [
    { name: 'Paid', value: stats.invoices.paid },
    { name: 'Unpaid', value: stats.invoices.unpaid },
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          <p className="text-gray-500 animate-pulse">Loading dashboard statistics...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 mt-1">Overview of your ISP operations</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-500 bg-white px-4 py-2 rounded-lg shadow-sm">
          <Clock size={16} />
          <span>Last updated: {new Date().toLocaleTimeString()}</span>
        </div>
      </div>
      
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Customers</p>
              <div className="flex items-baseline gap-2">
                <p className="text-3xl font-bold text-gray-900">{stats.customers.total}</p>
                <p className="text-sm text-green-600 font-medium">{stats.customers.active} active</p>
              </div>
            </div>
            <div className="bg-blue-100 p-3 rounded-xl text-blue-600">
              <Users size={24} />
            </div>
          </div>
        </div>

        <div className="card hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Network Status</p>
              <div className="flex items-baseline gap-2">
                <p className="text-3xl font-bold text-gray-900">{stats.devices.total}</p>
                <p className="text-sm text-green-600 font-medium">{stats.devices.online} online</p>
              </div>
            </div>
            <div className="bg-green-100 p-3 rounded-xl text-green-600">
              <Server size={24} />
            </div>
          </div>
        </div>

        <div className="card hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Support Tickets</p>
              <div className="flex items-baseline gap-2">
                <p className="text-3xl font-bold text-gray-900">{stats.tickets.total}</p>
                <p className={`text-sm font-medium ${stats.tickets.urgent > 0 ? 'text-red-600' : 'text-orange-600'}`}>
                  {stats.tickets.open} open {stats.tickets.urgent > 0 && `(${stats.tickets.urgent} urgent)`}
                </p>
              </div>
            </div>
            <div className={`p-3 rounded-xl ${stats.tickets.urgent > 0 ? 'bg-red-100 text-red-600' : 'bg-orange-100 text-orange-600'}`}>
              <LifeBuoy size={24} />
            </div>
          </div>
        </div>

        <div className="card hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Total Revenue</p>
              <div className="flex items-baseline gap-2">
                <p className="text-3xl font-bold text-gray-900">{stats.invoices.revenue.toLocaleString()} <span className="text-lg font-normal">PLN</span></p>
              </div>
            </div>
            <div className="bg-purple-100 p-3 rounded-xl text-purple-600">
              <TrendingUp size={24} />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Customer Status Chart */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Customer Status</h2>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={customerData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {customerData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <RechartsTooltip />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Invoice Status Chart */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Invoice Summary</h2>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={invoiceData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis />
                <RechartsTooltip />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  {invoiceData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[(index + 1) % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Section: Recent Customers & System Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Customers */}
        <div className="lg:col-span-2 card overflow-hidden">
          <div className="flex items-center justify-between mb-6 px-1">
            <h2 className="text-lg font-semibold text-gray-900">Recent Customers</h2>
            <button className="text-sm font-medium text-primary-600 hover:text-primary-700">View all</button>
          </div>
          <div className="overflow-x-auto -mx-6">
            <table className="w-full text-left border-collapse">
              <thead className="bg-gray-50 border-y border-gray-100">
                <tr>
                  <th className="px-6 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Name</th>
                  <th className="px-6 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">ID</th>
                  <th className="px-6 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {stats.recentCustomers.map((customer) => (
                  <tr key={customer.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">
                      {customer.attributes.firstName} {customer.attributes.lastName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                      {customer.attributes.customerId}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                        customer.attributes.accountStatus === 'active' 
                          ? 'bg-green-100 text-green-700' 
                          : 'bg-yellow-100 text-yellow-700'
                      }`}>
                        {customer.attributes.accountStatus}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-500 text-sm">
                      {new Date(customer.attributes.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Tickets */}
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900">Recent Tickets</h2>
            <Link to="/support-tickets" className="text-sm font-medium text-primary-600 hover:text-primary-700">View all</Link>
          </div>
          <div className="space-y-4">
            {stats.recentTickets.length === 0 ? (
              <p className="text-center py-4 text-gray-500 text-sm italic">No recent tickets.</p>
            ) : (
              stats.recentTickets.map(ticket => (
                <div key={ticket.id} className="flex items-start gap-3 p-3 hover:bg-gray-50 rounded-lg transition-colors border border-transparent hover:border-gray-100">
                  <div className={`mt-1 w-2 h-2 rounded-full shrink-0 ${
                    ticket.attributes.priority === 'urgent' ? 'bg-red-500' :
                    ticket.attributes.priority === 'high' ? 'bg-orange-500' : 'bg-blue-500'
                  }`}></div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{ticket.attributes.subject}</p>
                    <p className="text-xs text-gray-500 truncate">
                      {ticket.attributes.customer?.data?.attributes?.firstName} {ticket.attributes.customer?.data?.attributes?.lastName}
                    </p>
                  </div>
                  <span className="text-[10px] font-medium text-gray-400 whitespace-nowrap">
                    {new Date(ticket.attributes.createdAt).toLocaleDateString()}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* System Status Info */}
        <div className="space-y-6">
          <div className="card">
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-primary-100 p-2 rounded-lg text-primary-600">
                <AlertCircle size={20} />
              </div>
              <h2 className="text-lg font-semibold text-gray-900">System Info</h2>
            </div>
            <div className="space-y-4">
              <div className="p-3 bg-gray-50 rounded-lg space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Strapi API</span>
                  <div className="flex items-center gap-1.5 text-green-600 font-medium">
                    <div className="w-2 h-2 rounded-full bg-green-500"></div>
                    Connected
                  </div>
                </div>
                <div className="text-xs text-gray-500 font-mono truncate">
                  http://10.0.222.219:1337/api
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 border border-gray-100 rounded-lg text-center">
                  <p className="text-xs text-gray-500 mb-1 uppercase tracking-wider">Environment</p>
                  <p className="font-semibold text-gray-900 capitalize">{import.meta.env.MODE}</p>
                </div>
                <div className="p-3 border border-gray-100 rounded-lg text-center">
                  <p className="text-xs text-gray-500 mb-1 uppercase tracking-wider">Version</p>
                  <p className="font-semibold text-gray-900">0.1.0</p>
                </div>
              </div>
            </div>
          </div>

          <div className="card bg-gray-900 text-white">
            <h3 className="font-medium mb-2">Quick Tip</h3>
            <p className="text-sm text-gray-400">
              Use the sidebar to manage network devices and monitor bandwidth usage in real-time.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

