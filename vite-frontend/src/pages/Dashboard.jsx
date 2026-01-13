import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import {
  Users,
  Router,
  CreditCard,
  FileText,
  TrendingUp,
  TrendingDown,
  Activity,
  AlertCircle,
  CheckCircle2,
  ArrowRight
} from 'lucide-react'
import { api } from '../config/api'

const StatCard = ({ icon: Icon, label, value, trend, trendValue, color, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    className="glass-card p-6 card-hover"
  >
    <div className="flex items-start justify-between">
      <div className={`p-3 rounded-xl bg-gradient-to-br ${color}`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
      {trend && (
        <div className={`flex items-center gap-1 text-sm ${
          trend === 'up' ? 'text-green-400' : 'text-red-400'
        }`}>
          {trend === 'up' ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
          <span>{trendValue}%</span>
        </div>
      )}
    </div>
    <div className="mt-4">
      <h3 className="text-3xl font-display font-bold text-white">{value}</h3>
      <p className="text-dark-400 mt-1">{label}</p>
    </div>
  </motion.div>
)

const QuickAction = ({ to, icon: Icon, label, color, delay }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.9 }}
    animate={{ opacity: 1, scale: 1 }}
    transition={{ delay }}
  >
    <Link
      to={to}
      className={`flex items-center gap-4 p-4 rounded-xl bg-dark-800/50 border border-dark-700 hover:border-${color}-500/50 transition-all duration-300 group`}
    >
      <div className={`p-3 rounded-lg bg-${color}-500/10`}>
        <Icon className={`w-5 h-5 text-${color}-400`} />
      </div>
      <span className="font-medium text-dark-200 group-hover:text-white transition-colors">
        {label}
      </span>
      <ArrowRight className="w-4 h-4 ml-auto text-dark-500 group-hover:text-primary-400 group-hover:translate-x-1 transition-all" />
    </Link>
  </motion.div>
)

function Dashboard() {
  const [stats, setStats] = useState({
    customers: 0,
    devices: 0,
    subscriptions: 0,
    invoices: 0,
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true)
        
        // Fetch counts from different endpoints
        const [customers, devices, subscriptions, invoices] = await Promise.allSettled([
          api.get('/customers?pagination[pageSize]=1'),
          api.get('/devices?pagination[pageSize]=1'),
          api.get('/subscriptions?pagination[pageSize]=1'),
          api.get('/invoices?pagination[pageSize]=1'),
        ])

        setStats({
          customers: customers.status === 'fulfilled' ? customers.value.data?.meta?.pagination?.total || 0 : 0,
          devices: devices.status === 'fulfilled' ? devices.value.data?.meta?.pagination?.total || 0 : 0,
          subscriptions: subscriptions.status === 'fulfilled' ? subscriptions.value.data?.meta?.pagination?.total || 0 : 0,
          invoices: invoices.status === 'fulfilled' ? invoices.value.data?.meta?.pagination?.total || 0 : 0,
        })
        
        setError(null)
      } catch (err) {
        console.error('Error fetching stats:', err)
        setError('Nie można połączyć z API')
      } finally {
        setLoading(false)
      }
    }

    fetchStats()
  }, [])

  return (
    <div className="space-y-8">
      {/* Error Alert */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400"
        >
          <AlertCircle className="w-5 h-5" />
          <span>{error}</span>
        </motion.div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon={Users}
          label="Klienci"
          value={loading ? '...' : stats.customers}
          trend="up"
          trendValue="12"
          color="from-primary-500 to-primary-600"
          delay={0.1}
        />
        <StatCard
          icon={Router}
          label="Urządzenia"
          value={loading ? '...' : stats.devices}
          trend="up"
          trendValue="8"
          color="from-blue-500 to-blue-600"
          delay={0.2}
        />
        <StatCard
          icon={CreditCard}
          label="Abonamenty"
          value={loading ? '...' : stats.subscriptions}
          trend="up"
          trendValue="5"
          color="from-accent-500 to-accent-600"
          delay={0.3}
        />
        <StatCard
          icon={FileText}
          label="Faktury"
          value={loading ? '...' : stats.invoices}
          color="from-amber-500 to-amber-600"
          delay={0.4}
        />
      </div>

      {/* Activity Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="lg:col-span-2 glass-card p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display text-xl font-bold text-white">Ostatnia aktywność</h2>
            <Activity className="w-5 h-5 text-primary-400" />
          </div>
          
          <div className="space-y-4">
            {[
              { action: 'Nowy klient dodany', time: '5 minut temu', status: 'success' },
              { action: 'Faktura wygenerowana', time: '15 minut temu', status: 'success' },
              { action: 'Urządzenie zarejestrowane', time: '1 godzinę temu', status: 'success' },
              { action: 'Abonament odnowiony', time: '2 godziny temu', status: 'success' },
            ].map((item, idx) => (
              <div
                key={idx}
                className="flex items-center gap-4 p-4 rounded-xl bg-dark-900/30 border border-dark-800"
              >
                <div className={`p-2 rounded-lg ${
                  item.status === 'success' ? 'bg-green-500/10' : 'bg-red-500/10'
                }`}>
                  {item.status === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 text-green-400" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-red-400" />
                  )}
                </div>
                <div className="flex-1">
                  <p className="text-dark-200">{item.action}</p>
                  <p className="text-sm text-dark-500">{item.time}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="glass-card p-6"
        >
          <h2 className="font-display text-xl font-bold text-white mb-6">Szybkie akcje</h2>
          
          <div className="space-y-3">
            <QuickAction
              to="/customers"
              icon={Users}
              label="Dodaj klienta"
              color="primary"
              delay={0.7}
            />
            <QuickAction
              to="/devices"
              icon={Router}
              label="Nowe urządzenie"
              color="blue"
              delay={0.8}
            />
            <QuickAction
              to="/invoices"
              icon={FileText}
              label="Wystaw fakturę"
              color="amber"
              delay={0.9}
            />
            <QuickAction
              to="/support"
              icon={AlertCircle}
              label="Zgłoszenie"
              color="accent"
              delay={1.0}
            />
          </div>
        </motion.div>
      </div>

      {/* System Status */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="glass-card p-6"
      >
        <h2 className="font-display text-xl font-bold text-white mb-6">Status systemu</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { name: 'Strapi API', status: !error, latency: '45ms' },
            { name: 'Baza danych', status: !error, latency: '12ms' },
            { name: 'Usługi sieciowe', status: true, latency: '78ms' },
          ].map((service, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between p-4 rounded-xl bg-dark-900/30 border border-dark-800"
            >
              <div className="flex items-center gap-3">
                <div className={`w-3 h-3 rounded-full ${
                  service.status ? 'bg-green-400 animate-pulse' : 'bg-red-400'
                }`} />
                <span className="text-dark-200">{service.name}</span>
              </div>
              <span className="text-sm text-dark-500">{service.latency}</span>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  )
}

export default Dashboard











