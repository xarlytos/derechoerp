import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CreditCard, Download, Eye, Search, Filter, X, CheckCircle,
  AlertCircle, Clock, ChevronDown, Calendar, FileText,
  TrendingUp, TrendingDown, DollarSign, ArrowRight,
  Printer, Mail, ChevronLeft
} from 'lucide-react';
import type { PortalFactura } from '@/services/portalService';
import { PaymentModal } from '@/components/portal/PaymentModal';

interface PortalFacturasProps {
  facturas: PortalFactura[];
  isLoading?: boolean;
  onRefresh?: () => void;
  onPay?: (facturaId: string, metodoPago: string) => Promise<void>;
}

const getInvoiceStatusColor = (status: string) => {
  switch (status) {
    case 'PAGADA':
      return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
    case 'PENDIENTE':
      return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
    case 'VENCIDA':
      return 'bg-red-500/10 text-red-400 border-red-500/20';
    case 'ANULADA':
      return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
    default:
      return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
  }
};

const getInvoiceStatusText = (status: string) => {
  switch (status) {
    case 'PAGADA': return 'Pagada';
    case 'PENDIENTE': return 'Pendiente';
    case 'VENCIDA': return 'Vencida';
    case 'ANULADA': return 'Anulada';
    default: return status;
  }
};

const getInvoiceStatusIcon = (status: string) => {
  switch (status) {
    case 'PAGADA': return CheckCircle;
    case 'PENDIENTE': return Clock;
    case 'VENCIDA': return AlertCircle;
    case 'ANULADA': return X;
    default: return FileText;
  }
};

export default function PortalFacturas({
  facturas,
  isLoading = false,
  onRefresh,
  onPay
}: PortalFacturasProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedFactura, setSelectedFactura] = useState<PortalFactura | null>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  const filteredFacturas = useMemo(() => {
    return facturas.filter(fac => {
      const matchesSearch = !searchQuery || 
        fac.numero.toLowerCase().includes(searchQuery.toLowerCase()) ||
        fac.concepto.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesStatus = statusFilter === 'all' || fac.estado === statusFilter;
      
      return matchesSearch && matchesStatus;
    });
  }, [facturas, searchQuery, statusFilter]);

  const stats = useMemo(() => {
    const total = facturas.reduce((sum, f) => sum + f.importe, 0);
    const pendiente = facturas
      .filter(f => f.estado === 'PENDIENTE' || f.estado === 'VENCIDA')
      .reduce((sum, f) => sum + f.importe, 0);
    const pagado = facturas
      .filter(f => f.estado === 'PAGADA')
      .reduce((sum, f) => sum + f.importe, 0);
    
    return { total, pendiente, pagado };
  }, [facturas]);

  const handlePayInvoice = async (metodoPago: string) => {
    if (!selectedFactura || !onPay) return;
    
    try {
      await onPay(selectedFactura.id, metodoPago);
      setPaymentSuccess(true);
      setTimeout(() => {
        setPaymentSuccess(false);
        setShowPaymentModal(false);
        setSelectedFactura(null);
      }, 2000);
    } catch (error) {
      console.error('Error al pagar:', error);
    }
  };

  const isOverdue = (factura: PortalFactura) => {
    if (!factura.fechaVencimiento || factura.estado === 'PAGADA') return false;
    return new Date(factura.fechaVencimiento) < new Date();
  };

  if (selectedFactura) {
    const StatusIcon = getInvoiceStatusIcon(selectedFactura.estado);
    
    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => setSelectedFactura(null)}
            className="flex items-center gap-2 px-4 py-2 text-theme-secondary hover:text-theme-primary transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
            Volver a facturas
          </button>
          
          <div className="flex items-center gap-2">
            <button className="flex items-center gap-2 px-4 py-2 bg-theme-secondary text-theme-primary rounded-xl hover:bg-theme-tertiary transition-colors">
              <Printer className="w-4 h-4" />
              Imprimir
            </button>
            
            <button className="flex items-center gap-2 px-4 py-2 bg-theme-secondary text-theme-primary rounded-xl hover:bg-theme-tertiary transition-colors">
              <Download className="w-4 h-4" />
              Descargar PDF
            </button>
            
            {selectedFactura.estado === 'PENDIENTE' && onPay && (
              <button 
                onClick={() => setShowPaymentModal(true)}
                className="flex items-center gap-2 px-4 py-2 bg-accent text-white rounded-xl hover:bg-accent-hover transition-colors"
              >
                <CreditCard className="w-4 h-4" />
                Pagar ahora
              </button>
            )}
          </div>
        </div>

        {/* Factura details */}
        <div className="bg-theme-secondary/60 border border-theme rounded-2xl overflow-hidden">
          {/* Header de factura */}
          <div className="p-6 border-b border-theme">
            <div className="flex items-start justify-between mb-6">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <FileText className="w-6 h-6 text-accent" />
                  <h2 className="text-2xl font-bold text-theme-primary">
                    Factura {selectedFactura.numero}
                  </h2>
                </div>
                <p className="text-theme-secondary">{selectedFactura.concepto}</p>
              </div>
              
              <div className="text-right">
                <span className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-full border ${getInvoiceStatusColor(selectedFactura.estado)}`}>
                  <StatusIcon className="w-4 h-4" />
                  {getInvoiceStatusText(selectedFactura.estado)}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-theme-tertiary/30 rounded-xl">
                <p className="text-sm text-theme-muted mb-1">Fecha de emisión</p>
                <p className="font-medium text-theme-primary">
                  {selectedFactura.fechaEmision 
                    ? new Date(selectedFactura.fechaEmision).toLocaleDateString('es-ES')
                    : 'No disponible'}
                </p>
              </div>
              
              <div className="p-4 bg-theme-tertiary/30 rounded-xl">
                <p className="text-sm text-theme-muted mb-1">Fecha de vencimiento</p>
                <p className={`font-medium ${isOverdue(selectedFactura) ? 'text-red-400' : 'text-theme-primary'}`}>
                  {selectedFactura.fechaVencimiento 
                    ? new Date(selectedFactura.fechaVencimiento).toLocaleDateString('es-ES')
                    : 'No disponible'}
                  {isOverdue(selectedFactura) && <span className="ml-2 text-xs bg-red-500/20 text-red-400 px-2 py-0.5 rounded-full">Vencida</span>}
                </p>
              </div>
              
              <div className="p-4 bg-theme-tertiary/30 rounded-xl">
                <p className="text-sm text-theme-muted mb-1">Importe total</p>
                <p className="text-2xl font-bold text-theme-primary">
                  €{selectedFactura.importe.toLocaleString('es-ES', { minimumFractionDigits: 2 })}
                </p>
              </div>
            </div>
          </div>

          {/* Detalles de la factura (mock) */}
          <div className="p-6">
            <h3 className="text-lg font-semibold text-theme-primary mb-4">Detalle de la factura</h3>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between p-4 bg-theme-tertiary/30 rounded-xl">
                <div>
                  <p className="font-medium text-theme-primary">{selectedFactura.concepto}</p>
                  <p className="text-sm text-theme-muted">Servicios legales</p>
                </div>
                <p className="font-semibold text-theme-primary">€{selectedFactura.importe.toLocaleString('es-ES', { minimumFractionDigits: 2 })}</p>
              </div>
              
              <div className="border-t border-theme pt-4">
                <div className="flex items-center justify-between text-lg">
                  <span className="font-semibold text-theme-primary">Total</span>
                  <span className="font-bold text-2xl text-accent">
                    €{selectedFactura.importe.toLocaleString('es-ES', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Historial de pagos */}
        {selectedFactura.estado === 'PAGADA' && (
          <div className="bg-theme-secondary/60 border border-theme rounded-2xl p-6">
            <h3 className="text-lg font-semibold text-theme-primary mb-4 flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-emerald-400" />
              Pago confirmado
            </h3>
            
            <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-emerald-500/20 rounded-full flex items-center justify-center">
                  <CheckCircle className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                  <p className="font-medium text-theme-primary">Pago procesado correctamente</p>
                  <p className="text-sm text-theme-secondary">
                    Esta factura ha sido pagada y está al día.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Modal de pago */}
        <AnimatePresence>
          {showPaymentModal && (
            <PaymentModal
              factura={selectedFactura}
              onClose={() => setShowPaymentModal(false)}
              onPay={handlePayInvoice}
              success={paymentSuccess}
            />
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header y estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 bg-theme-secondary/60 border border-theme rounded-xl">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-accent/10 rounded-xl flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-accent" />
            </div>
            <div>
              <p className="text-2xl font-bold text-theme-primary">€{stats.total.toLocaleString('es-ES')}</p>
              <p className="text-sm text-theme-secondary">Total facturado</p>
            </div>
          </div>
        </div>

        <div className="p-4 bg-theme-secondary/60 border border-theme rounded-xl">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-amber-500/10 rounded-xl flex items-center justify-center">
              <Clock className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-amber-400">€{stats.pendiente.toLocaleString('es-ES')}</p>
              <p className="text-sm text-theme-secondary">Pendiente de pago</p>
            </div>
          </div>
        </div>

        <div className="p-4 bg-theme-secondary/60 border border-theme rounded-xl">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-emerald-500/10 rounded-xl flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-emerald-400">€{stats.pagado.toLocaleString('es-ES')}</p>
              <p className="text-sm text-theme-secondary">Total pagado</p>
            </div>
          </div>
        </div>
      </div>

      {/* Barra de herramientas */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-theme-muted" />
          <input
            type="text"
            placeholder="Buscar por número o concepto..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-theme-secondary/60 border border-theme rounded-xl text-theme-primary placeholder:text-theme-muted focus:outline-none focus:border-accent"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-theme-muted hover:text-theme-primary"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        
        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-3 bg-theme-secondary/60 border border-theme rounded-xl text-theme-primary focus:outline-none focus:border-accent"
          >
            <option value="all">Todos los estados</option>
            <option value="PENDIENTE">Pendientes</option>
            <option value="PAGADA">Pagadas</option>
            <option value="VENCIDA">Vencidas</option>
          </select>
          
          {onRefresh && (
            <button
              onClick={onRefresh}
              disabled={isLoading}
              className="px-4 py-2 bg-theme-secondary text-theme-primary rounded-xl hover:bg-theme-tertiary transition-colors disabled:opacity-50"
            >
              {isLoading ? 'Actualizando...' : 'Actualizar'}
            </button>
          )}
        </div>
      </div>

      {/* Lista de facturas */}
      {isLoading ? (
        <div className="text-center py-12">
          <div className="w-12 h-12 border-4 border-accent/20 border-t-accent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-theme-secondary">Cargando facturas...</p>
        </div>
      ) : filteredFacturas.length === 0 ? (
        <div className="text-center py-12 bg-theme-secondary/60 border border-theme rounded-2xl">
          <CreditCard className="w-16 h-16 text-theme-muted mx-auto mb-4" />
          <p className="text-theme-secondary">
            {searchQuery || statusFilter !== 'all' 
              ? 'No se encontraron facturas con esos filtros' 
              : 'No tienes facturas registradas'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredFacturas.map((factura) => {
            const StatusIcon = getInvoiceStatusIcon(factura.estado);
            const overdue = isOverdue(factura);
            
            return (
              <motion.div
                key={factura.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ scale: 1.01 }}
                className={`p-6 bg-theme-secondary/60 border rounded-2xl cursor-pointer hover:border-accent/50 transition-all ${
                  overdue ? 'border-red-500/30 bg-red-500/5' : 'border-theme'
                }`}
                onClick={() => setSelectedFactura(factura)}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                      factura.estado === 'PAGADA' ? 'bg-emerald-500/10' :
                      factura.estado === 'VENCIDA' ? 'bg-red-500/10' :
                      'bg-amber-500/10'
                    }`}>
                      <StatusIcon className={`w-6 h-6 ${
                        factura.estado === 'PAGADA' ? 'text-emerald-400' :
                        factura.estado === 'VENCIDA' ? 'text-red-400' :
                        'text-amber-400'
                      }`} />
                    </div>
                    
                    <div>
                      <h3 className="font-semibold text-theme-primary">{factura.numero}</h3>
                      <p className="text-sm text-theme-secondary">{factura.concepto}</p>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <p className="text-2xl font-bold text-theme-primary">
                      €{factura.importe.toLocaleString('es-ES', { minimumFractionDigits: 2 })}
                    </p>
                    <span className={`inline-flex items-center gap-1 px-3 py-1 text-xs font-medium rounded-full border ${getInvoiceStatusColor(factura.estado)}`}>
                      <StatusIcon className="w-3 h-3" />
                      {getInvoiceStatusText(factura.estado)}
                    </span>
                  </div>
                </div>
                
                <div className="flex items-center gap-6 text-sm text-theme-muted">
                  {factura.fechaEmision && (
                    <span className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      Emisión: {new Date(factura.fechaEmision).toLocaleDateString('es-ES')}
                    </span>
                  )}
                  
                  {factura.fechaVencimiento && (
                    <span className={`flex items-center gap-1 ${overdue ? 'text-red-400' : ''}`}>
                      <Clock className="w-4 h-4" />
                      Vence: {new Date(factura.fechaVencimiento).toLocaleDateString('es-ES')}
                      {overdue && <span className="ml-1 text-xs bg-red-500/20 px-2 py-0.5 rounded">VENCIDA</span>}
                    </span>
                  )}
                </div>
                
                {factura.estado === 'PENDIENTE' && onPay && (
                  <div className="mt-4 pt-4 border-t border-theme flex items-center justify-between">
                    <span className="text-sm text-theme-secondary">
                      Haz clic para ver detalles y pagar
                    </span>
                    <button className="flex items-center gap-2 px-4 py-2 bg-accent text-white rounded-xl hover:bg-accent-hover transition-colors"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedFactura(factura);
                      setShowPaymentModal(true);
                    }}
                    >
                      Pagar ahora
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export { PortalFacturas };
export type { PortalFacturasProps };
