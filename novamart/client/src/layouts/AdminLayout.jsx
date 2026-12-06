import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Package, Tag, ShoppingCart, Users, Ticket,
  Warehouse, Menu, X, LogOut, Bell, Store, ChevronRight,
  TrendingUp, Settings
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const navSections = [
  {
    label: 'Overview',
    items: [
      { path: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
    ],
  },
  {
    label: 'Catalogue',
    items: [
      { path: '/admin/products',   label: 'Products',    icon: Package },
      { path: '/admin/categories', label: 'Categories',  icon: Tag },
      { path: '/admin/inventory',  label: 'Inventory',   icon: Warehouse },
    ],
  },
  {
    label: 'Commerce',
    items: [
      { path: '/admin/orders',  label: 'Orders',    icon: ShoppingCart },
      { path: '/admin/coupons', label: 'Coupons',   icon: Ticket },
    ],
  },
  {
    label: 'People',
    items: [
      { path: '/admin/users', label: 'Customers', icon: Users },
    ],
  },
];

export default function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div className="min-h-screen flex" style={{ background: '#F1F5F9' }}>

      {/* ── Sidebar ───────────────────────────────────────────────── */}
      <aside
        className="flex-shrink-0 flex flex-col transition-all duration-300 ease-in-out relative"
        style={{
          width: collapsed ? '68px' : '240px',
          background: 'linear-gradient(180deg, #0F172A 0%, #131F35 100%)',
          borderRight: '1px solid rgba(255,255,255,0.06)',
        }}
      >
        {/* Brand */}
        <div
          className="flex items-center justify-between px-4 flex-shrink-0"
          style={{ height: '64px', borderBottom: '1px solid rgba(255,255,255,0.07)' }}
        >
          {!collapsed && (
            <div className="flex items-center gap-2.5 overflow-hidden">
              {/* Text-only wordmark */}
              <div>
                <p className="text-white font-bold text-base leading-none tracking-tight">NovaMart</p>
                <p className="text-white/35 text-[10px] font-medium mt-0.5 tracking-widest uppercase">Admin</p>
              </div>
            </div>
          )}
          <button
            onClick={() => setCollapsed((c) => !c)}
            className="flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center transition-colors"
            style={{ background: 'rgba(255,255,255,0.07)', marginLeft: collapsed ? 'auto' : 0 }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.14)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.07)'}
          >
            {collapsed ? <Menu size={15} className="text-white/70" /> : <X size={15} className="text-white/70" />}
          </button>
        </div>

        {/* Nav sections */}
        <nav className="flex-1 overflow-y-auto py-4" style={{ scrollbarWidth: 'none' }}>
          {navSections.map((section) => (
            <div key={section.label} className="mb-1">
              {/* Section label */}
              {!collapsed && (
                <p
                  className="px-4 mb-1 text-[10px] font-semibold uppercase tracking-widest"
                  style={{ color: 'rgba(255,255,255,0.25)' }}
                >
                  {section.label}
                </p>
              )}
              {collapsed && <div className="mx-3 my-2 h-px" style={{ background: 'rgba(255,255,255,0.07)' }} />}

              {section.items.map(({ path, label, icon: Icon, end }) => (
                <NavLink
                  key={path}
                  to={path}
                  end={end}
                  className="block mx-2 mb-0.5"
                >
                  {({ isActive }) => (
                    <span
                      className="flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-150 group"
                      style={{
                        background: isActive ? 'rgba(37,99,235,0.85)' : 'transparent',
                        boxShadow: isActive ? '0 2px 8px rgba(37,99,235,0.35)' : 'none',
                      }}
                      onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; }}
                      onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = 'transparent'; }}
                    >
                      <Icon
                        size={17}
                        className="flex-shrink-0 transition-colors"
                        style={{ color: isActive ? '#fff' : 'rgba(255,255,255,0.55)' }}
                      />
                      {!collapsed && (
                        <span
                          className="text-sm font-medium flex-1 truncate"
                          style={{ color: isActive ? '#fff' : 'rgba(255,255,255,0.65)' }}
                        >
                          {label}
                        </span>
                      )}
                      {!collapsed && isActive && (
                        <ChevronRight size={13} className="flex-shrink-0 text-white/60" />
                      )}
                    </span>
                  )}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        {/* User + logout */}
        <div
          className="flex-shrink-0 p-3"
          style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }}
        >
          {!collapsed && (
            <div
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg mb-1"
              style={{ background: 'rgba(255,255,255,0.05)' }}
            >
              <div
                className="flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold"
                style={{ background: 'linear-gradient(135deg, #2563EB, #1D4ED8)' }}
              >
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white text-xs font-semibold truncate">{user?.name}</p>
                <p className="text-white/40 text-[10px] truncate">{user?.email}</p>
              </div>
            </div>
          )}

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors text-sm"
            style={{ color: 'rgba(255,255,255,0.5)' }}
            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(239,68,68,0.12)'; e.currentTarget.style.color = '#FCA5A5'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'rgba(255,255,255,0.5)'; }}
          >
            <LogOut size={16} className="flex-shrink-0" />
            {!collapsed && <span className="font-medium">Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* ── Main area ─────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

        {/* Top bar */}
        <header className="flex-shrink-0 h-16 bg-white flex items-center justify-between px-6"
          style={{ borderBottom: '1px solid #E2E8F0' }}>
          {/* Page breadcrumb */}
          <div className="flex items-center gap-2">
            <span className="text-gray-400 text-sm">Admin</span>
            <ChevronRight size={14} className="text-gray-300" />
            <span className="text-sm font-semibold text-gray-900 capitalize">
              {location.pathname.split('/').pop() || 'Dashboard'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button className="w-9 h-9 rounded-lg flex items-center justify-center hover:bg-gray-100 transition-colors relative">
              <Bell size={17} className="text-gray-500" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
            </button>

            <div className="flex items-center gap-2.5 pl-3 ml-1 border-l border-border">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold"
                style={{ background: 'linear-gradient(135deg, #2563EB, #1D4ED8)' }}
              >
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <div className="hidden md:block">
                <p className="text-sm font-semibold text-gray-900 leading-none">{user?.name}</p>
                <p className="text-xs text-muted mt-0.5">Administrator</p>
              </div>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
