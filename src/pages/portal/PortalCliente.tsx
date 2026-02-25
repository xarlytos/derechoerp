import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Scale, FolderOpen, CreditCard, FileText, MessageSquare, 
  Calendar, User, Bell, LogOut, ChevronRight,
  Clock, AlertCircle, Download, Eye, Upload, Send,
  Lock, Crown, Gavel, Users, CheckCircle,
  ArrowLeft, FileSignature, Pen, DollarSign,
  TrendingUp, Home, Search, XCircle, Filter, Mail,
  Loader2, Settings
} from 'lucide-react';
import { CompressButton } from '@/components/compression/CompressButton';
import { ThemeToggleSimple } from '@/components/ThemeToggle';
import { useRole } from '@/hooks/useRole';
import type { UserRole } from '@/types/roles';
import { SignatureModal, SignatureInfoPanel, SignatureHelpButton } from '@/components/signature';
import { PushNotificationPrompt, PushToggle } from '@/components/portal/PushNotificationPrompt';
import { EmailSettingsPanel } from '@/components/portal/EmailSettingsPanel';
import { usePortalCliente } from '@/hooks/usePortalCliente';
import type { 
  PortalExpediente, 
  PortalFactura, 
  PortalDocumento, 
  PortalEvento, 
  PortalMensaje 
} from '@/services/portalService';

// Importar los nuevos componentes del portal
import PortalExpedientes from './PortalExpedientes';
import PortalDocumentos from './PortalDocumentos';
import PortalFacturas from './PortalFacturas';
import PortalMensajes from './PortalMensajes';
import PortalConfig from './PortalConfig';

type ActiveTab = 'dashboard' | 'cases' | 'invoices' | 'documents' | 'messages' | 'hearings' | 'settings';

interface PortalClienteProps {
  clienteId?: string;
}

// Configuración de acceso por rol para empleados del bufete
const ROLE_ACCESS: Record<UserRole, { canView: boolean; canSendMessages: boolean; description: string }> = {
  super_admin: { 
    canView: true, 
    canSendMessages: true,
    description: 'Acceso completo al portal del cliente para supervisión'
  },
  socio: { 
    canView: true, 
    canSendMessages: true,
    description: 'Acceso al portal del cliente para gestión de casos'
  },
  abogado_senior: { 
    canView: true, 
    canSendMessages: true,
    description: 'Acceso al portal del cliente para sus casos asignados'
  },
  abogado_junior: { 
    canView: true, 
    canSendMessages: true,
    description: 'Acceso al portal del cliente para sus casos asignados'
  },
  paralegal: { 
    canView: true, 
    canSendMessages: false,
    description: 'Vista de solo lectura del portal del cliente'
  },
  secretario: { 
    canView: true, 
    canSendMessages: false,
    description: 'Vista de solo lectura del portal del cliente'
  },
  administrador: { 
    canView: false, 
    canSendMessages: false,
    description: 'Sin acceso al portal del cliente'
  },
  contador: { 
    canView: false, 
    canSendMessages: false,
    description: 'Sin acceso al portal del cliente'
  },
  recepcionista: { 
    canView: false, 
    canSendMessages: false,
    description: 'Sin acceso al portal del cliente'
  },
};

export default function PortalCliente({ clienteId = '' }: PortalClienteProps) {
  const { role, roleConfig } = useRole();
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [toast, setToast] = useState<{message: string; type: 'success' | 'error'} | null>(null);
  
  // Estado para firma electrónica
  const [signatureModalOpen, setSignatureModalOpen] = useState(false);
  const [signatureInfoOpen, setSignatureInfoOpen] = useState(false);
  const [documentToSign, setDocumentToSign] = useState<{id: string; name: string} | null>(null);

  // Hook para datos del portal
  const { 
    resumen, 
    expedientes, 
    facturas, 
    documentos, 
    eventos, 
    mensajes, 
    isLoading, 
    error,
    stats,
    refrescar 
  } = usePortalCliente({ clienteId });

  // Permisos según rol
  const permissions = useMemo(() => ROLE_ACCESS[role], [role]);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Handlers funcionales
  const handleDownloadDocument = (docTitle: string) => {
    showToast(`Descargando ${docTitle}...`);
  };

  const handleDownloadInvoice = (invoiceId: string) => {
    showToast(`Descargando factura ${invoiceId}...`);
  };

  const handlePayInvoice = async (invoiceId: string, metodoPago: string) => {
    showToast(`Procesando pago de ${invoiceId}...`, 'success');
    // Aquí iría la llamada real a la API de pagos
    await new Promise(resolve => setTimeout(resolve, 1500));
    showToast('Pago procesado correctamente');
    refrescar();
  };

  const handleSendMessage = async (content: string) => {
    if (!permissions.canSendMessages) {
      showToast('No tienes permisos para enviar mensajes desde el portal del cliente', 'error');
      return;
    }
    showToast('Mensaje enviado correctamente');
  };

  const handleUploadDocument = (file: File) => {
    showToast(`Subiendo ${file.name}...`);
    // Aquí iría la llamada real a la API de subida
  };

  const handleSaveConfig = async (config: any) => {
    showToast('Configuración guardada correctamente');
  };

  // Si no tiene acceso
  if (!permissions.canView) {
    return (
      <div className="min-h-screen bg-theme-primary flex items-center justify-center p-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-lg w-full"
        >
          <div className="p-8 bg-theme-secondary/60 border border-theme rounded-2xl text-center">
            <div className="w-20 h-20 mx-auto mb-6 bg-theme-tertiary rounded-full flex items-center justify-center">
              <Lock className="w-10 h-10 text-theme-tertiary" />
            </div>
            <h2 className="text-2xl font-bold text-theme-primary mb-2">Portal del Cliente</h2>
            <p className="text-theme-secondary mb-6">
              Tu rol ({roleConfig.name}) no tiene acceso al portal del cliente.
            </p>
            <p className="text-sm text-theme-muted mb-6">
              {permissions.description}
            </p>
            <a 
              href="/dashboard"
              className="inline-flex items-center gap-2 px-6 py-3 bg-accent text-white font-medium rounded-xl hover:bg-accent-hover transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Volver al Dashboard
            </a>
          </div>
        </motion.div>
      </div>
    );
  }

  // Estados de carga
  if (isLoading) {
    return (
      <div className="min-h-screen bg-theme-primary flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-12 h-12 text-accent animate-spin" />
          <p className="text-theme-secondary">Cargando portal del cliente...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-theme-primary flex items-center justify-center p-6">
        <div className="max-w-lg w-full p-8 bg-theme-secondary/60 border border-theme rounded-2xl text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-theme-primary mb-2">Error al cargar</h2>
          <p className="text-theme-secondary mb-6">{error}</p>
          <button 
            onClick={() => refrescar()}
            className="px-6 py-3 bg-accent text-white font-medium rounded-xl hover:bg-accent-hover transition-colors"
          >
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  // Usar datos del resumen o valores por defecto
  const clienteInfo = resumen?.cliente || {
    id: clienteId,
    nombre: 'Cliente',
    email: '',
    telefono: '',
    clienteDesde: new Date().toISOString(),
  };

  const unreadMessages = mensajes.filter(m => !m.conversacion?.leido).length;
  const upcomingHearings = eventos.length;

  const menuItems = [
    { id: 'dashboard' as ActiveTab, label: 'Inicio', icon: Home, count: 0 },
    { id: 'cases' as ActiveTab, label: 'Mis Casos', icon: FolderOpen, count: expedientes.filter(c => c.estado === 'ACTIVO').length },
    { id: 'invoices' as ActiveTab, label: 'Facturas', icon: CreditCard, count: facturas.filter(i => i.estado === 'PENDIENTE').length },
    { id: 'documents' as ActiveTab, label: 'Documentos', icon: FileText, count: documentos.length },
    { id: 'messages' as ActiveTab, label: 'Mensajes', icon: MessageSquare, count: unreadMessages },
    { id: 'hearings' as ActiveTab, label: 'Audiencias', icon: Calendar, count: upcomingHearings },
    { id: 'settings' as ActiveTab, label: 'Configuración', icon: Settings, count: 0 },
  ];

  // Renderizar contenido según tab activo
  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <div className="space-y-6">
            {stats && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-4 bg-theme-secondary/60 border border-theme rounded-xl">
                  <p className="text-2xl font-bold text-theme-primary">{stats.expedientesActivos}</p>
                  <p className="text-sm text-theme-secondary">Casos Activos</p>
                </div>
                <div className="p-4 bg-theme-secondary/60 border border-theme rounded-xl">
                  <p className="text-2xl font-bold text-amber-400">{stats.facturasPendientes}</p>
                  <p className="text-sm text-theme-secondary">Facturas Pendientes</p>
                </div>
                <div className="p-4 bg-theme-secondary/60 border border-theme rounded-xl">
                  <p className="text-2xl font-bold text-purple-400">{stats.proximasAudiencias}</p>
                  <p className="text-sm text-theme-secondary">Próximas Audiencias</p>
                </div>
                <div className="p-4 bg-theme-secondary/60 border border-theme rounded-xl">
                  <p className="text-2xl font-bold text-emerald-400">{stats.mensajesNoLeidos}</p>
                  <p className="text-sm text-theme-secondary">Mensajes sin leer</p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Expedientes recientes */}
              <div className="bg-theme-secondary/60 border border-theme rounded-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-theme-primary">Expedientes Recientes</h3>
                  <button 
                    onClick={() => setActiveTab('cases')}
                    className="text-sm text-accent hover:underline"
                  >
                    Ver todos
                  </button>
                </div>
                
                {expedientes.slice(0, 3).length === 0 ? (
                  <p className="text-theme-secondary text-center py-8">No hay expedientes</p>
                ) : (
                  <div className="space-y-3">
                    {expedientes.slice(0, 3).map((exp) => (
                      <div key={exp.id} className="p-3 bg-theme-tertiary/30 rounded-xl">
                        <p className="font-medium text-theme-primary text-sm">{exp.numeroExpediente}</p>
                        <p className="text-xs text-theme-secondary truncate">{exp.descripcion}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Facturas pendientes */}
              <div className="bg-theme-secondary/60 border border-theme rounded-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-theme-primary">Facturas Pendientes</h3>
                  <button 
                    onClick={() => setActiveTab('invoices')}
                    className="text-sm text-accent hover:underline"
                  >
                    Ver todas
                  </button>
                </div>
                
                {facturas.filter(f => f.estado === 'PENDIENTE').length === 0 ? (
                  <p className="text-theme-secondary text-center py-8">No hay facturas pendientes</p>
                ) : (
                  <div className="space-y-3">
                    {facturas.filter(f => f.estado === 'PENDIENTE').slice(0, 3).map((fac) => (
                      <div key={fac.id} className="p-3 bg-theme-tertiary/30 rounded-xl flex items-center justify-between">
                        <div>
                          <p className="font-medium text-theme-primary text-sm">{fac.numero}</p>
                          <p className="text-xs text-theme-secondary">{fac.concepto}</p>
                        </div>
                        <p className="font-bold text-theme-primary">€{fac.importe.toLocaleString()}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        );

      case 'cases':
        return (
          <PortalExpedientes
            expedientes={expedientes}
            eventos={eventos}
            documentos={documentos}
            isLoading={isLoading}
            onRefresh={refrescar}
          />
        );

      case 'documents':
        return (
          <PortalDocumentos
            documentos={documentos}
            expedientes={expedientes}
            isLoading={isLoading}
            onRefresh={refrescar}
            onUpload={handleUploadDocument}
          />
        );

      case 'invoices':
        return (
          <PortalFacturas
            facturas={facturas}
            isLoading={isLoading}
            onRefresh={refrescar}
            onPay={handlePayInvoice}
          />
        );

      case 'messages':
        return (
          <div className="h-[calc(100vh-200px)] min-h-[500px]">
            <PortalMensajes
              mensajes={mensajes}
              isLoading={isLoading}
              onRefresh={refrescar}
              onSendMessage={handleSendMessage}
              canSendMessages={permissions.canSendMessages}
            />
          </div>
        );

      case 'hearings':
        return (
          <div className="bg-theme-secondary/60 border border-theme rounded-2xl p-6">
            <h2 className="text-xl font-bold text-theme-primary mb-6">Próximas Audiencias</h2>
            
            {eventos.length === 0 ? (
              <div className="text-center py-12">
                <Calendar className="w-16 h-16 text-theme-muted mx-auto mb-4" />
                <p className="text-theme-secondary">No tienes audiencias programadas</p>
              </div>
            ) : (
              <div className="space-y-4">
                {eventos.map((evento) => (
                  <motion.div
                    key={evento.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-6 bg-theme-tertiary/30 rounded-xl border border-theme"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 bg-accent/10 rounded-xl flex items-center justify-center">
                          <Calendar className="w-7 h-7 text-accent" />
                        </div>
                        
                        <div>
                          <h3 className="font-semibold text-theme-primary text-lg">{evento.titulo}</h3>
                          <p className="text-theme-secondary">{evento.descripcion}</p>
                          {evento.expediente && (
                            <p className="text-sm text-theme-muted mt-1">
                              Expediente: {evento.expediente.numeroExpediente}
                            </p>
                          )}
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <p className="font-semibold text-theme-primary">
                          {new Date(evento.fechaInicio).toLocaleDateString('es-ES', {
                            weekday: 'long',
                            day: 'numeric',
                            month: 'long'
                          })}
                        </p>
                        <p className="text-accent">
                          {new Date(evento.fechaInicio).toLocaleTimeString('es-ES', {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        );

      case 'settings':
        return (
          <PortalConfig
            clienteInfo={{
              nombre: clienteInfo.nombre,
              email: clienteInfo.email || '',
              telefono: clienteInfo.telefono,
            }}
            onSave={handleSaveConfig}
          />
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-theme-primary flex overflow-hidden">
      {/* Role Banner */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-accent text-white px-4 py-2">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            {role === 'super_admin' || role === 'socio' ? <Crown className="w-4 h-4" /> :
             role === 'abogado_senior' || role === 'abogado_junior' ? <Gavel className="w-4 h-4" /> :
             <Users className="w-4 h-4" />}
            <span className="font-medium text-sm">
              Vista del Portal del Cliente · {roleConfig.name}
            </span>
            {!permissions.canSendMessages && (
              <span className="text-xs bg-slate-950/20 px-2 py-0.5 rounded-full">
                Solo lectura
              </span>
            )}
          </div>
          <a 
            href="/dashboard"
            className="text-xs font-medium hover:underline flex items-center gap-1"
          >
            <ArrowLeft className="w-3 h-3" />
            Volver al bufete
          </a>
        </div>
      </div>

      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: sidebarOpen ? 280 : 80 }}
        className="bg-theme-secondary border-r border-theme flex flex-col flex-shrink-0 mt-9"
      >
        {/* Logo */}
        <div className="h-20 flex items-center px-6 border-b border-theme">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-amber-600 rounded-xl flex items-center justify-center flex-shrink-0">
              <Scale className="w-6 h-6 text-white" />
            </div>
            <AnimatePresence>
              {sidebarOpen && (
                <motion.span
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="font-bold text-xl text-theme-primary whitespace-nowrap"
                >
                  PORTAL<span className="text-accent">CLIENTE</span>
                </motion.span>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Client Info */}
        <AnimatePresence>
          {sidebarOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="p-4 border-b border-theme"
            >
              <div className="flex items-center gap-3 px-3 py-3 rounded-lg bg-theme-tertiary/50 border border-theme">
                <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-amber-600 rounded-full flex items-center justify-center text-lg font-bold text-white">
                  {clienteInfo.nombre?.charAt(0) || 'C'}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-theme-primary truncate">{clienteInfo.nombre}</p>
                  <p className="text-xs text-theme-secondary">Cliente desde {new Date(clienteInfo.clienteDesde).getFullYear()}</p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Navigation */}
        <nav className="flex-1 py-6 px-4 space-y-1 overflow-y-auto">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                activeTab === item.id
                  ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-white font-semibold shadow-lg shadow-amber-500/20'
                  : 'text-theme-secondary hover:bg-theme-tertiary hover:text-theme-primary'
              }`}
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              <AnimatePresence>
                {sidebarOpen && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex-1 text-left whitespace-nowrap"
                  >
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>
              {sidebarOpen && item.count > 0 && (
                <span className="px-2 py-0.5 bg-red-500 text-white text-xs font-bold rounded-full">
                  {item.count}
                </span>
              )}
            </button>
          ))}
        </nav>
      </motion.aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 mt-9 p-8 overflow-y-auto">
        <div className="max-w-6xl mx-auto w-full">
          {renderContent()}
        </div>
      </div>

      {/* Toast Notifications */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 50, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: 20, x: '-50%' }}
            className={`fixed bottom-6 left-1/2 z-50 px-6 py-3 rounded-xl shadow-lg flex items-center gap-3 ${
              toast.type === 'success' ? 'bg-emerald-500 text-slate-950' : 'bg-red-500 text-white'
            }`}
          >
            {toast.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
            <span className="font-medium">{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Signature Modal */}
      <AnimatePresence>
        {signatureModalOpen && documentToSign && (
          <SignatureModal
            documentId={documentToSign.id}
            documentName={documentToSign.name}
            onClose={() => {
              setSignatureModalOpen(false);
              setDocumentToSign(null);
            }}
            onSign={(signatureData) => {
              console.log('Documento firmado:', signatureData);
              setSignatureModalOpen(false);
              setDocumentToSign(null);
              showToast('Documento firmado correctamente');
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export { PortalCliente };
export type { PortalClienteProps };
export { PortalExpedientes, PortalDocumentos, PortalFacturas, PortalMensajes, PortalConfig };
