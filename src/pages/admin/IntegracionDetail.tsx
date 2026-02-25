import { motion, AnimatePresence } from 'framer-motion';
import {
  X, Globe, Calendar, CheckCircle, AlertTriangle, Star,
  Download, Shield, Sparkles, ChevronRight, Zap, Tag,
  ExternalLink, Clock
} from 'lucide-react';
import type { IntegracionMarketplace } from '@/services/marketplaceService';

interface IntegracionDetailProps {
  integracion: IntegracionMarketplace | null;
  isOpen: boolean;
  onClose: () => void;
}

const getEstadoBadge = (estado: string) => {
  const styles: Record<string, string> = {
    public: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    private: 'bg-slate-500/10 text-slate-400 border-slate-500/20',
    beta: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    deprecated: 'bg-red-500/10 text-red-400 border-red-500/20',
  };
  const labels: Record<string, string> = {
    public: 'Pública',
    private: 'Privada',
    beta: 'Beta',
    deprecated: 'Obsoleta',
  };
  return { style: styles[estado] || styles.public, label: labels[estado] || estado };
};

const getCategoriaIcon = (categoria: string) => {
  const icons: Record<string, string> = {
    productividad: '📊',
    comunicacion: '💬',
    almacenamiento: '💾',
    facturacion: '💰',
    crm: '👥',
    legal: '⚖️',
    contabilidad: '📑',
    recursos_humanos: '🤝',
    notificaciones: '🔔',
    analitica: '📈',
    seguridad: '🔒',
    personalizada: '⚙️',
  };
  return icons[categoria] || '📦';
};

const getCategoriaLabel = (categoria: string) => {
  const labels: Record<string, string> = {
    productividad: 'Productividad',
    comunicacion: 'Comunicación',
    almacenamiento: 'Almacenamiento',
    facturacion: 'Facturación',
    crm: 'CRM',
    legal: 'Legal',
    contabilidad: 'Contabilidad',
    recursos_humanos: 'Recursos Humanos',
    notificaciones: 'Notificaciones',
    analitica: 'Analítica',
    seguridad: 'Seguridad',
    personalizada: 'Personalizada',
  };
  return labels[categoria] || categoria;
};

export default function IntegracionDetail({ integracion, isOpen, onClose }: IntegracionDetailProps) {
  if (!integracion) return null;

  const { style: estadoStyle, label: estadoLabel } = getEstadoBadge(integracion.estado);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-slate-900 border-b border-slate-800 p-6 flex items-center justify-between z-10">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-xl bg-slate-800 flex items-center justify-center overflow-hidden">
                  {integracion.icono ? (
                    <img 
                      src={integracion.icono} 
                      alt={integracion.nombre}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  ) : (
                    <span className="text-2xl">{getCategoriaIcon(integracion.categoria)}</span>
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-bold text-white">{integracion.nombre}</h2>
                    {integracion.destacado && <Sparkles className="w-5 h-5 text-amber-500" />}
                  </div>
                  <p className="text-sm text-slate-400 capitalize">{getCategoriaLabel(integracion.categoria)}</p>
                </div>
              </div>
              <button 
                onClick={onClose} 
                className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="flex items-center justify-between">
                <span className={`px-3 py-1.5 text-sm font-medium rounded-full border ${estadoStyle}`}>
                  {estadoLabel}
                </span>
                
                {integracion.oficial && (
                  <div className="flex items-center gap-2 text-emerald-400 text-sm">
                    <Shield className="w-4 h-4" />
                    <span>Oficial</span>
                  </div>
                )}
              </div>

              <p className="text-slate-300">{integracion.descripcion}</p>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-slate-800/50 rounded-xl">
                  <div className="flex items-center gap-2 text-slate-400 mb-1">
                    <Globe className="w-4 h-4" />
                    <p className="text-xs">Proveedor</p>
                  </div>
                  <p className="text-sm text-white font-medium">{integracion.proveedor.nombre}</p>
                </div>
                <div className="p-4 bg-slate-800/50 rounded-xl">
                  <div className="flex items-center gap-2 text-slate-400 mb-1">
                    <Calendar className="w-4 h-4" />
                    <p className="text-xs">Fecha de Publicación</p>
                  </div>
                  <p className="text-sm text-white">
                    {new Date(integracion.fechaPublicacion).toLocaleDateString('es-ES')}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="p-4 bg-slate-800/50 rounded-xl text-center">
                  <div className="flex items-center justify-center gap-1 mb-1">
                    <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                    <span className="text-lg font-bold text-white">{integracion.valoraciones.promedio}</span>
                  </div>
                  <p className="text-xs text-slate-400">{integracion.estadisticas.reseñas} reseñas</p>
                </div>
                
                <div className="p-4 bg-slate-800/50 rounded-xl text-center">
                  <div className="flex items-center justify-center gap-1 mb-1">
                    <Download className="w-4 h-4 text-blue-500" />
                    <span className="text-lg font-bold text-white">{integracion.estadisticas.instalaciones.toLocaleString()}</span>
                  </div>
                  <p className="text-xs text-slate-400">Instalaciones</p>
                </div>
                
                <div className="p-4 bg-slate-800/50 rounded-xl text-center">
                  <div className="flex items-center justify-center gap-1 mb-1">
                    <Zap className="w-4 h-4 text-emerald-500" />
                    <span className="text-lg font-bold text-white">{integracion.version}</span>
                  </div>
                  <p className="text-xs text-slate-400">Versión</p>
                </div>
              </div>

              {integracion.precios.length > 0 && (
                <div className="p-4 bg-slate-800/50 rounded-xl">
                  <h4 className="text-sm font-semibold text-white mb-3">Planes y Precios</h4>
                  <div className="space-y-2">
                    {integracion.precios.map((plan) => (
                      <div 
                        key={plan.id}
                        className={`p-3 rounded-lg border ${
                          plan.popular 
                            ? 'border-amber-500/30 bg-amber-500/5' 
                            : 'border-slate-700 bg-slate-800/30'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-white">{plan.nombre}</p>
                            <p className="text-xs text-slate-400">
                              {plan.tipo === 'free' 
                                ? 'Gratis' 
                                : plan.tipo === 'one_time'
                                ? `€${plan.precio} pago único`
                                : plan.tipo === 'usage'
                                ? `€${plan.precio} por uso`
                                : `€${plan.precio}/${plan.periodo === 'mes' ? 'mes' : 'año'}`
                              }
                            </p>
                          </div>
                          {plan.popular && (
                            <span className="px-2 py-1 text-xs bg-amber-500/20 text-amber-400 rounded-full">
                              Popular
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {integracion.permisos.length > 0 && (
                <div className="p-4 bg-slate-800/50 rounded-xl">
                  <h4 className="text-sm font-semibold text-white mb-3">Permisos Requeridos</h4>
                  <div className="space-y-2">
                    {integracion.permisos.map((permiso, idx) => (
                      <div key={idx} className="flex items-start gap-2">
                        <CheckCircle className={`w-4 h-4 mt-0.5 ${
                          permiso.obligatorio ? 'text-emerald-400' : 'text-slate-500'
                        }`} />
                        <div>
                          <p className="text-sm text-white">{permiso.nombre}</p>
                          <p className="text-xs text-slate-400">{permiso.descripcion}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="p-4 bg-slate-800/50 rounded-xl">
                <h4 className="text-sm font-semibold text-white mb-3">Etiquetas</h4>
                <div className="flex flex-wrap gap-2">
                  {integracion.etiquetas.map((tag) => (
                    <span 
                      key={tag}
                      className="px-3 py-1.5 text-xs bg-slate-800 border border-slate-700 text-slate-300 rounded-full flex items-center gap-1"
                    >
                      <Tag className="w-3 h-3" />
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="p-4 bg-slate-800/50 rounded-xl">
                <div className="flex items-center gap-2 text-slate-400 mb-2">
                  <Clock className="w-4 h-4" />
                  <p className="text-xs">Última Actualización</p>
                </div>
                <p className="text-sm text-white">
                  {new Date(integracion.ultimaActualizacion).toLocaleDateString('es-ES', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </p>
              </div>
            </div>

            <div className="sticky bottom-0 bg-slate-900 border-t border-slate-800 p-6 flex gap-3">
              <button 
                onClick={onClose}
                className="flex-1 px-4 py-2.5 bg-slate-800 text-white rounded-xl hover:bg-slate-700 transition-colors"
              >
                Cerrar
              </button>
              {integracion.sitioWeb && (
                <a
                  href={integracion.sitioWeb}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 px-4 py-2.5 bg-blue-500 text-white font-medium rounded-xl hover:bg-blue-400 transition-colors flex items-center justify-center gap-2"
                >
                  <ExternalLink className="w-4 h-4" />
                  Visitar Sitio
                </a>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
