import React, { useState } from 'react';
import {
  Sliders,
  Shield,
  ShieldAlert,
  Database,
  Download,
  RotateCcw,
  Building,
  CheckCircle2,
  Lock,
  Server,
  Layers,
  Code
} from 'lucide-react';
import { FinancialConfig, UserRole } from '../../types/crm';
import { dataService } from '../../services/dataService';

interface UsersSettingsModuleProps {
  config: FinancialConfig;
  onConfigUpdated: () => void;
  onRoleSwitch: (role: UserRole) => void;
}

export const UsersSettingsModule: React.FC<UsersSettingsModuleProps> = ({
  config,
  onConfigUpdated,
  onRoleSwitch
}) => {
  const [formData, setFormData] = useState<FinancialConfig>(config);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [resetConfirm, setResetConfirm] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    dataService.updateFinancialConfig(formData);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
    onConfigUpdated();
  };

  const handleReset = () => {
    dataService.resetDemoData();
    setResetConfirm(false);
    onConfigUpdated();
  };

  const handleExportJson = () => {
    const jsonStr = dataService.exportFullBackupJson();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `finveda_crm_backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Explicit Architecture & Security Notice (Strict Future Compatibility Requirement) */}
      <div className="p-4 bg-amber-50/80 border border-amber-200 rounded-xl text-xs text-amber-900 space-y-1.5">
        <div className="flex items-center gap-2 font-bold text-amber-950">
          <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0" />
          <span>Security Boundary & PHP + MySQL Architecture Specification</span>
        </div>
        <p className="leading-relaxed text-amber-900/90">
          <strong>Demo Notice:</strong> This application is currently running with an isolated frontend mock data-service layer. Client authentication, permission levels, audit logs, and interest allocations shown here are illustrative demonstrations. In production, authentication and financial formulas are enforced server-side via PHP 8.2 with PDO prepared statements and relational MySQL 8 tables.
        </p>
      </div>

      {/* Role Switcher & Permissions Demonstration */}
      <div className="p-5 bg-white border border-slate-200/90 rounded-xl space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Role & Permission Simulator
            </h2>
            <p className="text-xs text-slate-500">
              Switch roles to verify UI permission gating across all 10 modules
            </p>
          </div>

          <div className="flex items-center gap-2 p-1 bg-slate-100 rounded-lg text-xs font-medium">
            <button
              onClick={() => onRoleSwitch('admin')}
              className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
                config.currentRole === 'admin'
                  ? 'bg-white text-slate-900 shadow-xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Administrator (Vikramaditya Rao)
            </button>
            <button
              onClick={() => onRoleSwitch('staff')}
              className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
                config.currentRole === 'staff'
                  ? 'bg-white text-slate-900 shadow-xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Field Staff (Amit Joshi)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-1.5">
            <div className="font-semibold text-slate-900 flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-indigo-600" />
              <span>Admin Capabilities</span>
            </div>
            <ul className="text-slate-600 space-y-1 list-disc list-inside">
              <li>Onboard new investor capital agreements</li>
              <li>Revise investor return rates and principal terms</li>
              <li>Sanction loan facilities & modify calculation models</li>
              <li>Configure statutory company parameters & grace periods</li>
              <li>Export and reset global system state</li>
            </ul>
          </div>

          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-1.5">
            <div className="font-semibold text-slate-900 flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-slate-500" />
              <span>Staff Capabilities & Guardrails</span>
            </div>
            <ul className="text-slate-600 space-y-1 list-disc list-inside">
              <li>Record daily payment collections & issue receipts</li>
              <li>Upload WhatsApp confirmation proofs and KYC docs</li>
              <li>Listen to call recordings with mandatory access logging</li>
              <li>View directory and search repayment schedules</li>
              <li className="text-rose-700 font-medium">Restricted from revising terms or changing financial config</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Configurable Financial Terms Form */}
      <form onSubmit={handleSave} className="p-5 bg-white border border-slate-200/90 rounded-xl space-y-4 text-xs">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Statutory Company & Financial Parameters
            </h2>
            <p className="text-xs text-slate-500">
              Configurable terms printed on receipts and applied to default loan calculations
            </p>
          </div>
          {saveSuccess && (
            <span className="text-xs font-semibold text-emerald-700 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Saved successfully</span>
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Company Registered Name</label>
            <input
              type="text"
              disabled={config.currentRole !== 'admin'}
              value={formData.companyName}
              onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 disabled:bg-slate-100"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Brand Trade Name</label>
            <input
              type="text"
              disabled={config.currentRole !== 'admin'}
              value={formData.tradeName}
              onChange={(e) => setFormData({ ...formData, tradeName: e.target.value })}
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 disabled:bg-slate-100"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Company GSTIN</label>
            <input
              type="text"
              disabled={config.currentRole !== 'admin'}
              value={formData.gstin}
              onChange={(e) => setFormData({ ...formData, gstin: e.target.value })}
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg font-mono uppercase text-slate-900 disabled:bg-slate-100"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Company PAN</label>
            <input
              type="text"
              disabled={config.currentRole !== 'admin'}
              value={formData.panNumber}
              onChange={(e) => setFormData({ ...formData, panNumber: e.target.value })}
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg font-mono uppercase text-slate-900 disabled:bg-slate-100"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Receipt Number Prefix</label>
            <input
              type="text"
              disabled={config.currentRole !== 'admin'}
              value={formData.receiptPrefix}
              onChange={(e) => setFormData({ ...formData, receiptPrefix: e.target.value })}
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg font-mono uppercase text-slate-900 disabled:bg-slate-100"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Default Calculation Model</label>
            <select
              disabled={config.currentRole !== 'admin'}
              value={formData.defaultInterestModel}
              onChange={(e) => setFormData({ ...formData, defaultInterestModel: e.target.value as any })}
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 disabled:bg-slate-100"
            >
              <option value="reducing">Reducing Balance EMI</option>
              <option value="flat">Flat Interest Rate</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Default Penalty Rate (% / Mo)</label>
            <input
              type="number"
              step="0.1"
              disabled={config.currentRole !== 'admin'}
              value={formData.defaultPenaltyRatePerMonth}
              onChange={(e) => setFormData({ ...formData, defaultPenaltyRatePerMonth: Number(e.target.value) })}
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg font-mono text-slate-900 disabled:bg-slate-100"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Grace Period (Days)</label>
            <input
              type="number"
              disabled={config.currentRole !== 'admin'}
              value={formData.gracePeriodDays}
              onChange={(e) => setFormData({ ...formData, gracePeriodDays: Number(e.target.value) })}
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg font-mono text-slate-900 disabled:bg-slate-100"
            />
          </div>
        </div>

        <div>
          <label className="block font-semibold text-slate-700 mb-1">Registered Address</label>
          <input
            type="text"
            disabled={config.currentRole !== 'admin'}
            value={formData.address}
            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
            className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 disabled:bg-slate-100"
          />
        </div>

        {config.currentRole === 'admin' && (
          <div className="pt-3 border-t border-slate-200 flex justify-end">
            <button
              type="submit"
              className="px-4 py-2 font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            >
              Save Configuration Changes
            </button>
          </div>
        )}
      </form>

      {/* Backup & Demo Reset Section */}
      <div className="p-5 bg-white border border-slate-200/90 rounded-xl space-y-4 text-xs">
        <div className="pb-3 border-b border-slate-100">
          <h2 className="text-sm font-semibold text-slate-900">
            Database Snapshot & Reset Operations
          </h2>
          <p className="text-xs text-slate-500">
            Export JSON state or reset local modifications back to initial seed data
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <button
            onClick={handleExportJson}
            className="w-full sm:w-auto flex items-center justify-center gap-1.5 px-4 py-2 font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Full JSON Backup</span>
          </button>

          {resetConfirm ? (
            <div className="flex items-center gap-2">
              <span className="text-rose-700 font-medium">Confirm state wipe?</span>
              <button
                onClick={handleReset}
                className="px-3 py-1.5 font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg cursor-pointer"
              >
                Yes, Reset All
              </button>
              <button
                onClick={() => setResetConfirm(false)}
                className="px-3 py-1.5 text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              onClick={() => setResetConfirm(true)}
              className="w-full sm:w-auto flex items-center justify-center gap-1.5 px-4 py-2 font-medium text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-lg transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset to Initial Demo State</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
