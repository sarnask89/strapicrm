import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  LayoutDashboard,
  Users,
  Router,
  CreditCard,
  FileText,
  Network,
  HeadphonesIcon,
  Menu,
  X,
  Zap,
  ChevronRight
} from 'lucide-react'

const navItems = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/customers', label: 'Klienci', icon: Users },
  { path: '/devices', label: 'Urządzenia', icon: Router },
  { path: '/subscriptions', label: 'Abonamenty', icon: CreditCard },
  { path: '/invoices', label: 'Faktury', icon: FileText },
  { path: '/ip-networks', label: 'Sieci IP', icon: Network },
  { path: '/support', label: 'Zgłoszenia', icon: HeadphonesIcon },
]

function Layout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const location = useLocation()

  return (
    <div className="min-h-screen bg-dark-950 bg-pattern">
      {/* Sidebar */}
      <motion.aside
        initial={{ x: -300 }}
        animate={{ x: 0 }}
        className={`fixed top-0 left-0 h-full z-50 transition-all duration-300 ${
          sidebarOpen ? 'w-64' : 'w-20'
        }`}
      >
        <div className="h-full glass-card rounded-none rounded-r-2xl flex flex-col">
          {/* Logo */}
          <div className="p-6 border-b border-primary-500/10">
            <Link to="/" className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center neon-glow">
                <Zap className="w-6 h-6 text-white" />
              </div>
              {sidebarOpen && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="font-display font-bold text-xl text-gradient"
                >
                  STRAPI CRM
                </motion.span>
              )}
            </Link>
          </div>

          {/* Navigation */}
          <nav className="flex-1 py-6 px-3 space-y-2 overflow-y-auto">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path
              const Icon = item.icon

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group relative ${
                    isActive
                      ? 'bg-gradient-to-r from-primary-500/20 to-accent-500/10 text-primary-400 neon-border'
                      : 'text-dark-400 hover:text-primary-400 hover:bg-dark-800/50'
                  }`}
                >
                  <Icon className={`w-5 h-5 ${isActive ? 'text-primary-400' : ''}`} />
                  {sidebarOpen && (
                    <span className="font-medium">{item.label}</span>
                  )}
                  {isActive && sidebarOpen && (
                    <ChevronRight className="w-4 h-4 ml-auto text-primary-400" />
                  )}
                  
                  {/* Tooltip for collapsed sidebar */}
                  {!sidebarOpen && (
                    <div className="absolute left-full ml-2 px-3 py-2 bg-dark-800 rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-50 border border-primary-500/20">
                      <span className="text-sm text-dark-200">{item.label}</span>
                    </div>
                  )}
                </Link>
              )
            })}
          </nav>

          {/* Toggle Button */}
          <div className="p-4 border-t border-primary-500/10">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-dark-900/50 hover:bg-dark-800 text-dark-400 hover:text-primary-400 transition-all duration-200"
            >
              {sidebarOpen ? (
                <>
                  <X className="w-5 h-5" />
                  <span className="text-sm">Zwiń</span>
                </>
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main
        className={`transition-all duration-300 min-h-screen ${
          sidebarOpen ? 'ml-64' : 'ml-20'
        }`}
      >
        {/* Header */}
        <header className="sticky top-0 z-40 glass border-b border-primary-500/10">
          <div className="px-8 py-4 flex items-center justify-between">
            <div>
              <h1 className="font-display text-2xl font-bold text-gradient">
                {navItems.find(item => item.path === location.pathname)?.label || 'Dashboard'}
              </h1>
              <p className="text-sm text-dark-500 mt-1">
                Strapi CRM Management System
              </p>
            </div>
            
            <div className="flex items-center gap-4">
              {/* Status indicator */}
              <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-dark-800/50 border border-primary-500/20">
                <div className="w-2 h-2 rounded-full bg-primary-400 animate-pulse" />
                <span className="text-sm text-dark-400">Online</span>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="p-8">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            {children}
          </motion.div>
        </div>
      </main>
    </div>
  )
}

export default Layout











