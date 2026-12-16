import React, { useState, useEffect } from 'react';
import { Header } from './components/layout/Header';
import { Sidebar, ModuleKey, navItems } from './components/layout/Sidebar';
import { MobileNav } from './components/layout/MobileNav';
import { DashboardModule } from './components/modules/DashboardModule';
import { ClientsModule } from './components/modules/ClientsModule';
import { PaymentsModule } from './components/modules/PaymentsModule';
import { InvestorsModule } from './components/modules/InvestorsModule';
import { DocumentsModule } from './components/modules/DocumentsModule';
import { WhatsAppConfirmationsModule } from './components/modules/WhatsAppConfirmationsModule';
import { CallRecordingsModule } from './components/modules/CallRecordingsModule';
import { AuditHistoryModule } from './components/modules/AuditHistoryModule';
import { ReportsModule } from './components/modules/ReportsModule';
import { UsersSettingsModule } from './components/modules/UsersSettingsModule';
import { RecordPaymentModal } from './components/modules/RecordPaymentModal';
import { PrintableReceipt } from './components/modules/PrintableReceipt';
import { Modal } from './components/ui/Modal';
import { dataService } from './services/dataService';
import { FinancialConfig, Payment, UserRole } from './types/crm';

export default function App() {
  const [activeModule, setActiveModule] = useState<ModuleKey>('dashboard');
  const [config, setConfig] = useState<FinancialConfig>(dataService.getFinancialConfig());
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Global Record Payment Modal
  const [isRecordPaymentOpen, setIsRecordPaymentOpen] = useState(false);
  const [preselectedClientId, setPreselectedClientId] = useState<string | undefined>(undefined);
  const [preselectedLoanId, setPreselectedLoanId] = useState<string | undefined>(undefined);

  // Global Printable Receipt Modal
  const [viewingReceiptPayment, setViewingReceiptPayment] = useState<Payment | null>(null);

  // State refresher key to force updates across modules upon transactions
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleDataChanged = () => {
    setConfig(dataService.getFinancialConfig());
    setRefreshTrigger((prev) => prev + 1);
  };

  const handleRoleSwitch = (newRole: UserRole) => {
    dataService.switchUserRole(newRole);
    setConfig(dataService.getFinancialConfig());
    setRefreshTrigger((prev) => prev + 1);
  };

  const openRecordPaymentWithClient = (clientId?: string, loanId?: string) => {
    setPreselectedClientId(clientId);
    setPreselectedLoanId(loanId);
    setIsRecordPaymentOpen(true);
  };

  const currentModuleItem = navItems.find((n) => n.key === activeModule);
  const currentTitle = currentModuleItem ? currentModuleItem.label : 'FinVeda CRM';

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col antialiased font-sans text-slate-900 pb-16 lg:pb-0">
      <div className="flex flex-1">
        {/* Desktop Sidebar (256px) */}
        <Sidebar
          activeModule={activeModule}
          onSelectModule={(mod) => {
            setActiveModule(mod);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          userRole={config.currentRole}
          userName={config.currentUser.name}
        />

        {/* Main Work Area */}
        <div className="flex-1 flex flex-col min-w-0">
          <Header
            currentModuleTitle={currentTitle}
            userRole={config.currentRole}
            userName={config.currentUser.name}
            onRoleSwitch={handleRoleSwitch}
            onOpenRecordPayment={() => openRecordPaymentWithClient()}
            onToggleMobileMenu={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          />

          {/* Module View Container */}
          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto" key={refreshTrigger}>
            {activeModule === 'dashboard' && (
              <DashboardModule
                onNavigate={(mod) => setActiveModule(mod)}
                onOpenRecordPayment={() => openRecordPaymentWithClient()}
                onOpenNewClient={() => setActiveModule('clients')}
                onViewReceipt={(payment) => setViewingReceiptPayment(payment)}
              />
            )}

            {activeModule === 'clients' && (
              <ClientsModule
                onOpenRecordPaymentWithClient={(clientId, loanId) =>
                  openRecordPaymentWithClient(clientId, loanId)
                }
                onViewReceipt={(payment) => setViewingReceiptPayment(payment)}
              />
            )}

            {activeModule === 'payments' && (
              <PaymentsModule
                onOpenRecordPayment={() => openRecordPaymentWithClient()}
                onViewReceipt={(payment) => setViewingReceiptPayment(payment)}
              />
            )}

            {activeModule === 'investors' && (
              <InvestorsModule userRole={config.currentRole} />
            )}

            {activeModule === 'documents' && <DocumentsModule />}

            {activeModule === 'whatsapp' && <WhatsAppConfirmationsModule />}

            {activeModule === 'calls' && (
              <CallRecordingsModule userRole={config.currentRole} />
            )}

            {activeModule === 'audit' && <AuditHistoryModule />}

            {activeModule === 'reports' && <ReportsModule />}

            {activeModule === 'settings' && (
              <UsersSettingsModule
                config={config}
                onConfigUpdated={handleDataChanged}
                onRoleSwitch={handleRoleSwitch}
              />
            )}
          </main>
        </div>
      </div>

      {/* Mobile Drawer & Persistent Bottom Navigation */}
      <MobileNav
        activeModule={activeModule}
        onSelectModule={(mod) => {
          setActiveModule(mod);
          setIsMobileMenuOpen(false);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        isOpenDrawer={isMobileMenuOpen}
        onCloseDrawer={() => setIsMobileMenuOpen(false)}
        userRole={config.currentRole}
        userName={config.currentUser.name}
      />

      {/* GLOBAL MODAL: Record Payment */}
      <RecordPaymentModal
        isOpen={isRecordPaymentOpen}
        onClose={() => {
          setIsRecordPaymentOpen(false);
          setPreselectedClientId(undefined);
          setPreselectedLoanId(undefined);
        }}
        preselectedClientId={preselectedClientId}
        preselectedLoanId={preselectedLoanId}
        onSuccess={handleDataChanged}
      />

      {/* GLOBAL MODAL: Printable Receipt View */}
      {viewingReceiptPayment && (
        <Modal
          isOpen={true}
          onClose={() => setViewingReceiptPayment(null)}
          title={`Receipt #${viewingReceiptPayment.receiptNo}`}
          subtitle="Official Financial Payment Voucher"
          maxWidth="3xl"
        >
          <PrintableReceipt
            payment={viewingReceiptPayment}
            config={config}
            onClose={() => setViewingReceiptPayment(null)}
          />
        </Modal>
      )}
    </div>
  );
}
