import React from 'react';
import {
  LayoutDashboard,
  Users,
  Receipt,
  TrendingUp,
  FolderLock,
  MessageSquare,
  Headphones,
  History,
  FileSpreadsheet,
  Sliders,
  ShieldCheck,
  Building2
} from 'lucide-react';
import { UserRole } from '../../types/crm';

export type ModuleKey =
  | 'dashboard'
  | 'clients'
  | 'payments'
  | 'investors'
  | 'documents'
  | 'whatsapp'
  | 'calls'
  | 'audit'
  | 'reports'
  | 'settings';

interface SidebarProps {
  activeModule: ModuleKey;
  onSelectModule: (module: ModuleKey) => void;
  userRole: UserRole;
  userName: string;
}

export const navItems: { key: ModuleKey; label: string; icon: React.ElementType; adminOnly?: boolean }[] = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { key: 'clients', label: 'Clients & Loans', icon: Users },
  { key: 'payments', label: 'Payments & Receipts', icon: Receipt },
  { key: 'investors', label: 'Investors & Returns', icon: TrendingUp },
  { key: 'documents', label: 'Document Vault', icon: FolderLock },
  { key: 'whatsapp', label: 'WhatsApp Proofs', icon: MessageSquare },
  { key: 'calls', label: 'Call Recordings', icon: Headphones },
  { key: 'audit', label: 'Audit Trail', icon: History },
  { key: 'reports', label: 'Reports & Exports', icon: FileSpreadsheet },
  { key: 'settings', label: 'Users & Settings', icon: Sliders }
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeModule,
  onSelectModule,
  userRole,
  userName
}) => {
  return (
    <aside className="hidden lg:flex flex-col w-64 bg-slate-900 text-slate-300 h-screen sticky top-0 border-r border-slate-800 select-none">
      {/* Brand Header */}
      <div className="h-16 flex items-center px-6 border-b border-slate-800/80 gap-3">
        <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold text-sm shadow-inner">
          FV
        </div>
        <div>
          <div className="text-sm font-bold text-white tracking-tight flex items-center gap-1.5">
            <span>FinVeda</span>
            <span className="text-[11px] font-normal text-slate-400">CRM</span>
          </div>
          <div className="text-[11px] text-slate-400">Financial & Client Mgmt</div>
        </div>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <div className="px-3 pb-2 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
          Modules
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeModule === item.key;
          return (
            <button
              key={item.key}
              onClick={() => onSelectModule(item.key)}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors text-left whitespace-nowrap ${
                isActive
                  ? 'bg-slate-800 text-white font-semibold'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-indigo-400' : 'text-slate-400'}`} />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Current Operator Profile & Mode */}
      <div className="p-3 border-t border-slate-800 bg-slate-950/40">
        <div className="p-2.5 rounded-lg bg-slate-850/60 border border-slate-800/60 flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-indigo-300 text-xs font-semibold">
            {userName.slice(0, 2).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-medium text-white truncate">{userName}</div>
            <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
              <ShieldCheck className="w-3 h-3 text-indigo-400" />
              <span className="capitalize">{userRole} Access</span>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
};
