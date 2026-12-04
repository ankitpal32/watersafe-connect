import {
  Activity,
  BarChart3,
  BookOpen,
  CheckSquare,
  ClipboardCheck,
  Database,
  Droplets,
  FileCheck2,
  FileText,
  FlaskConical,
  HeartPulse,
  History,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareWarning,
  QrCode,
  Settings,
  Shield,
  Users,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import { useAuth } from '../../hooks/useAuth';
import { useLanguage } from '../../hooks/useLanguage';

const SIDEBAR_SECTIONS = [
  {
    id: 'overview',
    en: 'OVERVIEW',
    bn: 'সারসংক্ষেপ',
    items: [
      { to: '/admin', tab: 'overview', icon: LayoutDashboard, en: 'Dashboard', bn: 'ড্যাশবোর্ড' },
    ],
  },
  {
    id: 'data',
    en: 'DATA MANAGEMENT',
    bn: 'তথ্য ব্যবস্থাপনা',
    items: [
      { to: '/admin?tab=cgwb', tab: 'cgwb', icon: Activity, en: 'CGWB Groundwater Data', bn: 'CGWB ভূগর্ভস্থ জল তথ্য' },
      { to: '/admin?tab=sources', tab: 'sources', icon: Droplets, en: 'Public Water Sources', bn: 'সরকারি পানীয় জলের উৎস' },
      { to: '/admin?tab=labs', tab: 'labs', icon: FlaskConical, en: 'Water-Testing Laboratories', bn: 'জল পরীক্ষাগার' },
      { to: '/admin/reports', icon: FileText, en: 'Laboratory Reports', bn: 'পরীক্ষাগার রিপোর্ট' },
      { to: '/admin?tab=standards', tab: 'standards', icon: BookOpen, en: 'Water Quality Standards', bn: 'জলের মানদণ্ড (BIS)' },
      { to: '/admin?tab=datasets', tab: 'datasets', icon: Database, en: 'Official Data Sources', bn: 'সরকারি তথ্য উৎস' },
    ],
  },
  {
    id: 'verification',
    en: 'VERIFICATION',
    bn: 'যাচাইকরণ',
    items: [
      { to: '/admin/verification', icon: CheckSquare, en: 'Pending Verification', bn: 'অপেক্ষমাণ যাচাই' },
      { to: '/admin?tab=requests', tab: 'requests', icon: ClipboardCheck, en: 'Source Verification', bn: 'উৎস যাচাইকরণ' },
      { to: '/admin/samples', icon: FileCheck2, en: 'Sample & Report Queue', bn: 'নমুনা ও রিপোর্ট সারি' },
    ],
  },
  {
    id: 'community',
    en: 'COMMUNITY',
    bn: 'নাগরিক পরিষেবা',
    items: [
      { to: '/admin/community-cases', icon: MessageSquareWarning, en: 'Community Reports', bn: 'নাগরিক প্রতিবেদন' },
      { to: '/admin/testing-requests', icon: FlaskConical, en: 'Testing Requests', bn: 'পরীক্ষার অনুরোধ' },
      { to: '/admin/followups', icon: History, en: 'Follow-up Management', bn: 'ফলো-আপ ব্যবস্থাপনা' },
    ],
  },
  {
    id: 'platform',
    en: 'PLATFORM MANAGEMENT',
    bn: 'প্ল্যাটফর্ম ব্যবস্থাপনা',
    items: [
      { to: '/admin/qr-codes', icon: QrCode, en: 'QR Source Management', bn: 'QR উৎস ব্যবস্থাপনা' },
      { to: '/admin?tab=users', tab: 'users', icon: Users, en: 'User Management', bn: 'ব্যবহারকারী ব্যবস্থাপনা' },
      { to: '/admin?tab=roles', tab: 'roles', icon: KeyRound, en: 'Roles & Permissions', bn: 'ভূমিকা ও অনুমতি' },
      { to: '/admin?tab=audit', tab: 'audit', icon: Shield, en: 'Audit Logs', bn: 'অডিট লগ' },
    ],
  },
  {
    id: 'analytics',
    en: 'ANALYTICS',
    bn: 'বিশ্লেষণ',
    items: [
      { to: '/admin/pilot', icon: BarChart3, en: 'Pilot Evaluation', bn: 'পাইলট মূল্যায়ন' },
      { to: '/admin?tab=analytics', tab: 'analytics', icon: BarChart3, en: 'Reports & Statistics', bn: 'রিপোর্ট ও পরিসংখ্যান' },
    ],
  },
  {
    id: 'system',
    en: 'SYSTEM',
    bn: 'সিস্টেম',
    items: [
      { to: '/admin?tab=settings', tab: 'settings', icon: Settings, en: 'Settings', bn: 'সেটিংস' },
      { to: '/admin?tab=health', tab: 'health', icon: HeartPulse, en: 'System Health', bn: 'সিস্টেম স্বাস্থ্য' },
    ],
  },
];

export function AdminLayout({ title, subtitle, actions, children }) {
  const { user, logout } = useAuth();
  const { language } = useLanguage();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const searchParams = new URLSearchParams(location.search);
  const currentTab = searchParams.get('tab') || 'overview';

  const isItemActive = (item) => {
    if (item.tab) {
      return location.pathname === '/admin' && currentTab === item.tab;
    }
    return location.pathname === item.to;
  };

  const navList = (
    <nav aria-label="Admin sidebar navigation" className="space-y-5 p-4">
      {SIDEBAR_SECTIONS.map((sec) => (
        <div key={sec.id}>
          <p className="px-2.5 text-[11px] font-bold uppercase tracking-wider text-[#702900]/70">
            {language === 'bn' ? sec.bn : sec.en}
          </p>
          <ul className="mt-1.5 space-y-1">
            {sec.items.map((item) => {
              const Icon = item.icon;
              const active = isItemActive(item);
              return (
                <li key={`${item.to}-${item.en}`}>
                  <Link
                    to={item.to}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex min-h-[40px] items-center gap-2.5 rounded-[10px] px-2.5 py-2 text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-[#D95A00] text-white font-bold shadow-xs'
                        : 'text-[#702900] hover:bg-[#F7E5D2]/70'
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 shrink-0 ${active ? 'text-white' : 'text-[#D95A00]'}`}
                      aria-hidden="true"
                    />
                    <span className="truncate">{language === 'bn' ? item.bn : item.en}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );

  return (
    <div className="min-h-[calc(100vh-68px)] bg-[#F7E5D2]/20">
      <div className="mx-auto flex max-w-[1440px]">
        {/* Desktop Sticky Sidebar */}
        <aside className="hidden w-64 shrink-0 border-r border-[#F7E5D2] bg-white lg:block">
          <div className="sticky top-[71px] max-h-[calc(100vh-71px)] overflow-y-auto">
            {navList}
          </div>
        </aside>

        {/* Mobile Collapsible Sidebar Drawer */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-[#702900]/35"
              onClick={() => setSidebarOpen(false)}
              aria-hidden="true"
            />
            <aside className="ws-mobile-drawer relative z-10 h-full w-72 max-w-[85vw] overflow-y-auto border-r border-[#F7E5D2] bg-white shadow-xl">
              <div className="flex items-center justify-between border-b border-[#F7E5D2] px-4 py-3">
                <span className="text-sm font-bold text-[#702900]">
                  {language === 'bn' ? 'প্রশাসন মেনু' : 'Admin Menu'}
                </span>
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  aria-label="Close admin menu"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-[8px] border border-[#F7E5D2] text-[#702900] cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              {navList}
            </aside>
          </div>
        )}

        {/* Main Content Area */}
        <div className="min-w-0 flex-1">
          {/* Top Admin Bar */}
          <div className="border-b border-[#F7E5D2] bg-white px-4 py-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => setSidebarOpen(true)}
                  aria-label="Open admin menu"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-[#F7E5D2] bg-white text-[#702900] hover:bg-[#F7E5D2] lg:hidden cursor-pointer"
                >
                  <Menu className="h-5 w-5" aria-hidden="true" />
                </button>
                <div className="min-w-0">
                  <nav aria-label="Breadcrumb" className="text-[11px] font-semibold text-[#702900]/75">
                    <Link to="/admin" className="hover:underline">
                      Admin
                    </Link>
                    <span className="mx-1.5">/</span>
                    <span className="text-[#702900]">{title}</span>
                  </nav>
                  <h1 className="truncate text-lg font-bold text-[#702900] sm:text-xl">
                    {title}
                  </h1>
                  {subtitle && (
                    <p className="mt-0.5 text-xs text-[#702900]/80">{subtitle}</p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {user && (
                  <span className="rounded-[8px] bg-[#F5A000] px-2.5 py-1 text-xs font-bold text-[#702900]">
                    {user.role}
                  </span>
                )}
                {actions}
                <button
                  type="button"
                  onClick={logout}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[10px] border border-[#F7E5D2] bg-white px-3 py-1.5 text-xs font-bold text-[#702900] hover:bg-[#F7E5D2] cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5 text-[#D95A00]" aria-hidden="true" />
                  Sign Out
                </button>
              </div>
            </div>
          </div>

          <div className="p-4 sm:p-6 lg:p-8">{children}</div>
        </div>
      </div>
    </div>
  );
}
