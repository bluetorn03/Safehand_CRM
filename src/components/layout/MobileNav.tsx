import React from 'react';
import {
  LayoutDashboard,
  Users,
  Receipt,
  FileSpreadsheet,
  Menu,
  X,
  TrendingUp,
  FolderLock,
  MessageSquare,
  Headphones,
  History,
  Sliders
} from 'lucide-react';
import { ModuleKey, navItems } from './Sidebar';
import { UserRole } from '../../types/crm';

interface MobileNavProps {
  activeModule: ModuleKey;
  onSelectModule: (module: ModuleKey) => void;
  isOpenDrawer: boolean;
  onCloseDrawer: () => void;
  userRole: UserRole;
  userName: string;
}

export const MobileNav: React.FC<MobileNavProps> = ({
  activeModule,
  onSelectModule,
  isOpenDrawer,
  onCloseDrawer,
  userRole,
  userName
}) => {
  // Mobile Bottom Bar items (Top 4 most frequent daily workflows + Menu drawer trigger)
  const quickItems: { key: ModuleKey; label: string; icon: React.ElementType }[] = [
    { key: 'dashboard', label: 'Home', icon: LayoutDashboard },
    { key: 'clients', label: 'Clients', icon: Users },
    { key: 'payments', label: 'Payments', icon: Receipt },
    { key: 'reports', label: 'Reports', icon: FileSpreadsheet }
  ];

  return (
    <>
      {/* Slide-out Drawer for Full Navigation */}
      {isOpenDrawer && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
            onClick={onCloseDrawer}
          />

          {/* Drawer content */}
          <div className="relative w-72 max-w-[80vw] bg-slate-900 text-slate-200 flex flex-col h-full shadow-2xl z-10">
            <div className="h-16 px-5 flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded bg-indigo-600 flex items-center justify-center text-white font-bold text-xs">
                  FV
                </div>
                <span className="font-bold text-sm text-white">FinVeda CRM</span>
              </div>
              <button
                onClick={onCloseDrawer}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 px-3 py-3 space-y-1 overflow-y-auto">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeModule === item.key;
                return (
                  <button
                    key={item.key}
                    onClick={() => {
                      onSelectModule(item.key);
                      onCloseDrawer();
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors text-left ${
                      isActive
                        ? 'bg-slate-800 text-white font-semibold'
                        : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                    }`}
                  >
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-indigo-400' : 'text-slate-400'}`} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="p-4 border-t border-slate-800 bg-slate-950/60 text-xs text-slate-400">
              <div className="text-white font-medium">{userName}</div>
              <div className="capitalize mt-0.5">{userRole} Operator</div>
            </div>
          </div>
        </div>
      )}

      {/* Persistent Bottom Bar for Android/Mobile (Height ~56px <= 15% of 640px+ viewport) */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-200/90 h-14 flex items-center justify-around px-2 shadow-lg safe-bottom">
        {quickItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeModule === item.key;
          return (
            <button
              key={item.key}
              onClick={() => onSelectModule(item.key)}
              className={`flex flex-col items-center justify-center w-14 h-12 rounded-lg transition-colors ${
                isActive ? 'text-indigo-600 font-semibold' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="text-[10px] tracking-tight mt-0.5">{item.label}</span>
            </button>
          );
        })}

        {/* Menu button to open remaining modules */}
        <button
          onClick={onCloseDrawer}
          className="flex flex-col items-center justify-center w-14 h-12 text-slate-500 hover:text-slate-900 rounded-lg"
        >
          <Menu className="w-4 h-4" />
          <span className="text-[10px] tracking-tight mt-0.5">More</span>
        </button>
      </div>
    </>
  );
};
