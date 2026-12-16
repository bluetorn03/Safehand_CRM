import React from 'react';
import { PlusCircle, ShieldAlert, UserCheck, Menu } from 'lucide-react';
import { UserRole } from '../../types/crm';

interface HeaderProps {
  currentModuleTitle: string;
  userRole: UserRole;
  userName: string;
  onRoleSwitch: (newRole: UserRole) => void;
  onOpenRecordPayment: () => void;
  onToggleMobileMenu: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentModuleTitle,
  userRole,
  userName,
  onRoleSwitch,
  onOpenRecordPayment,
  onToggleMobileMenu
}) => {
  return (
    <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-sm border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4">
      {/* Left Zone: Mobile toggle & Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onToggleMobileMenu}
          className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 text-sm">
          <span className="font-semibold text-slate-900 whitespace-nowrap truncate">
            {currentModuleTitle}
          </span>
          <span className="hidden sm:inline text-slate-300">/</span>
          <span className="hidden sm:inline text-xs text-slate-500 whitespace-nowrap">
            Portfolio Workspace
          </span>
        </div>
      </div>

      {/* Right Zone: Role Switcher & Primary Action Button */}
      <div className="flex items-center gap-3 shrink-0">
        {/* Permission Demo Switcher */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-lg text-xs">
          <button
            onClick={() => onRoleSwitch('admin')}
            className={`px-2.5 py-1 rounded-md font-medium transition-colors whitespace-nowrap ${
              userRole === 'admin'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
            title="Administrator mode: full access to financial terms, deletions, and investor term revisions"
          >
            Admin
          </button>
          <button
            onClick={() => onRoleSwitch('staff')}
            className={`px-2.5 py-1 rounded-md font-medium transition-colors whitespace-nowrap ${
              userRole === 'staff'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
            title="Staff mode: operational access only, restricted from changing terms or deleting audit records"
          >
            Staff
          </button>
        </div>

        {/* Primary CTA Button */}
        <button
          onClick={onOpenRecordPayment}
          className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 active:scale-[0.98] rounded-lg transition-all shadow-xs whitespace-nowrap shrink-0"
        >
          <PlusCircle className="w-3.5 h-3.5" />
          <span>Record Payment</span>
        </button>
      </div>
    </header>
  );
};
