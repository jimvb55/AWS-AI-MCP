import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, MessageSquare, Server, BarChart3, Network, Cloud } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { api } from '../../services/api';

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const location = useLocation();
  const { currentAccount, accounts, setCurrentAccount, setAccounts } = useAppStore();
  const [switching, setSwitching] = useState(false);

  useEffect(() => {
    // Load available accounts on mount
    api.getAccounts().then((response) => {
      if (response.success) {
        setAccounts(response.accounts);
        setCurrentAccount(response.currentAccount);
      }
    }).catch((error) => {
      console.error('Failed to load accounts:', error);
    });
  }, [setAccounts, setCurrentAccount]);

  const handleAccountSwitch = async (accountName: string) => {
    if (accountName === currentAccount || switching) return;
    
    setSwitching(true);
    try {
      const response = await api.switchAccount(accountName);
      if (response.success) {
        setCurrentAccount(accountName);
      }
    } catch (error) {
      console.error('Failed to switch account:', error);
    } finally {
      setSwitching(false);
    }
  };

  const navigation = [
    { name: 'Chat', href: '/chat', icon: MessageSquare },
    { name: 'Resources', href: '/resources', icon: Server },
    { name: 'Diagrams', href: '/diagrams', icon: Network },
    { name: 'Cost Analysis', href: '/costs', icon: BarChart3 },
  ];

  return (
    <div className="flex h-screen bg-gray-900 text-gray-100">
      {/* Sidebar */}
      <div
        className={`${
          sidebarOpen ? 'w-64' : 'w-0'
        } transition-all duration-300 bg-gray-800 border-r border-gray-700 overflow-hidden`}
      >
        <div className="p-4">
          <h1 className="text-xl font-bold text-blue-400">AWS AI Assistant</h1>
        </div>
        <nav className="mt-8">
          {navigation.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.href;
            return (
              <Link
                key={item.name}
                to={item.href}
                className={`flex items-center px-4 py-3 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                }`}
              >
                <Icon className="mr-3 h-5 w-5" />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-gray-800 border-b border-gray-700 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="text-gray-400 hover:text-white mr-4"
            >
              {sidebarOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
            <h2 className="text-lg font-semibold">
              {navigation.find((item) => item.href === location.pathname)?.name || 'Dashboard'}
            </h2>
          </div>
          
          {/* AWS Account Selector */}
          <div className="flex items-center space-x-2">
            <Cloud className="h-5 w-5 text-gray-400" />
            <select
              value={currentAccount}
              onChange={(e) => handleAccountSwitch(e.target.value)}
              disabled={switching || accounts.length === 0}
              className="bg-gray-700 text-white px-3 py-1.5 rounded border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {accounts.length === 0 ? (
                <option>No accounts available</option>
              ) : (
                accounts.map((account) => (
                  <option key={account.name} value={account.name}>
                    {account.name} ({account.region})
                  </option>
                ))
              )}
            </select>
            {switching && (
              <span className="text-sm text-gray-400">Switching...</span>
            )}
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-auto p-6">{children}</main>
      </div>
    </div>
  );
}
