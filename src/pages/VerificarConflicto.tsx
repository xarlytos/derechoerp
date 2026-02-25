import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, ShieldAlert, CheckCircle, XCircle, AlertTriangle,
  ChevronRight, RefreshCw, FileSearch, AlertOctagon,
  User, Building2, ArrowRight, Loader2, Shield
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { useConflictos } from '@/hooks/useConflictos';
import type { Conflicto } from '@/types/conflictos';
import {
  getTipoConflictoColor,
  getSeveridadColor,
  getTipoConflictoTexto
} from '@/types/conflictos';

export default function VerificarConflicto() {
  const { 
    permisos, 
    analizarExpedienteEnTiempoReal, 
    ejecutarAnalisis,
    isAnalizando,
    error 
  } = useConflictos();

  const [expedienteId, setExpedienteId] = useState('');
  const [conflictosDetectados, setConflictosDetectados] = useState<Conflicto[]>([]);
  const [analisisCompletado, setAnalisisCompletado] = useState(false);
  const [mensajeError, setMensajeError] = useState<string | null>(null);
  const [analisisGuardado, setAnalisisGuardado] = useState(false);

  const handleVerificar = async () => {
    if (!expedienteId.trim()) {
      setMensajeError('Por favor ingrese un ID de expediente');
      return;
    }

    setMensajeError(null);
    setConflictosDetectados([]);
    setAnalisisCompletado(false);
    setAnalisisGuardado(false);

    try {
      const conflictos = await analizarExpedienteEnTiempoReal(expedienteId);
      setConflictosDetectados(conflictos);
      setAnalisisCompletado(true);
    } catch (err) {
      setMensajeError('Error al verificar conflictos. Intente nuevamente.');
    }
  };

  const handleGuardarAnalisis = async () => {
    try {
      await ejecutarAnalisis(expedienteId);
      setAnalisisGuardado(true);
      setTimeout(() => setAnalisisGuardado(false), 3000);
    } catch (err) {
      setMensajeError('Error al guardar el análisis');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleVerificar();
    }
  };

  if (!permisos.puedeVer) {
    return (
      <AppLayout title="Acceso Restringido">
        <div className="flex items-center justify-center h-full">
          <div className="text-center">
            <Shield className="w-16 h-16 text-slate-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-theme-primary mb-2">Acceso Restringido</h2>
            <p className="text-theme-secondary">No tiene permisos para verificar conflictos.</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout title="Verificar Conflicto de Intereses">
      <div className="p-6 max-w-[1200px] mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 text-sm text-theme-secondary mb-2">
            <span>Conflictos</span>
            <ChevronRight className="w-4 h-4" />
            <span className="text-accent font-medium">Verificar Conflicto</span>
          </div>
          <h1 className="text-3xl font-bold text-theme-primary mb-2">
            Verificar Conflicto de Intereses
          </h1>
          <p className="text-theme-secondary">
            Analice un expediente para detectar posibles conflictos de intereses antes de aceptar el caso.
          </p>
        </div>

        {/* Búsqueda */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-theme-secondary border border-theme rounded-xl p-6 mb-6"
        >
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-theme-secondary mb-2">
                ID del Expediente
              </label>
              <div className="relative">
                <FileSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-theme-tertiary" />
                <input
                  type="text"
                  value={expedienteId}
                  onChange={(e) => setExpedienteId(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ej: EXP-2024-001"
                  className="w-full pl-10 pr-4 py-3 bg-theme-primary border border-theme rounded-lg text-theme-primary placeholder:text-theme-tertiary focus:outline-none focus:border-accent"
                  disabled={isAnalizando}
                />
              </div>
            </div>
            <div className="flex items-end">
              <button
                onClick={handleVerificar}
                disabled={!expedienteId.trim() || isAnalizando}
                className="flex items-center gap-2 px-6 py-3 bg-accent text-white rounded-lg hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
              >
                {isAnalizando ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Analizando...
                  </>
                ) : (
                  <>
                    <Search className="w-5 h-5" />
                    Verificar
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Mensaje de error */}
          <AnimatePresence>
            {mensajeError && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-4 p-4 bg-rose-500/10 border border-rose-500/30 rounded-lg flex items-center gap-3 text-rose-500"
              >
                <AlertTriangle className="w-5 h-5 flex-shrink-0" />
                <span>{mensajeError}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Estado de error del hook */}
        {error && (
          <div className="mb-6 p-4 bg-rose-500/10 border border-rose-500/30 rounded-lg text-rose-500">
            {error}
          </div>
        )}

        {/* Resultados */}
        <AnimatePresence mode="wait">
          {analisisCompletado && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              {/* Resumen */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <ResumenCard
                  icon={ShieldAlert}
                  label="Total Conflictos"
                  value={conflictosDetectados.length}
                  color={conflictosDetectados.length > 0 ? 'rose' : 'emerald'}
                />
                <ResumenCard
                  icon={AlertOctagon}
                  label="Críticos"
                  value={conflictosDetectados.filter(c => c.severidad === 'critica').length}
                  color="rose"
                />
                <ResumenCard
                  icon={AlertTriangle}
                  label="Altos"
                  value={conflictosDetectados.filter(c => c.severidad === 'alta').length}
                  color="amber"
                />
              </div>

              {/* Estado general */}
              <div className={`p-6 rounded-xl border ${
                conflictosDetectados.length === 0 
                  ? 'bg-emerald-500/10 border-emerald-500/30' 
                  : 'bg-amber-500/10 border-amber-500/30'
              }`}>
                <div className="flex items-start gap-4">
                  <div className={`p-3 rounded-full ${
                    conflictosDetectados.length === 0 
                      ? 'bg-emerald-500/20' 
                      : 'bg-amber-500/20'
                  }`}>
                    {conflictosDetectados.length === 0 ? (
                      <CheckCircle className="w-8 h-8 text-emerald-500" />
                    ) : (
                      <ShieldAlert className="w-8 h-8 text-amber-500" />
                    )}
                  </div>
                  <div className="flex-1">
                    <h3 className={`text-xl font-semibold mb-2 ${
                      conflictosDetectados.length === 0 
                        ? 'text-emerald-500' 
                        : 'text-amber-500'
                    }`}>
                      {conflictosDetectados.length === 0 
                        ? 'No se detectaron conflictos' 
                        : `Se detectaron ${conflictosDetectados.length} conflicto(s)`
                      }
                    </h3>
                    <p className="text-theme-secondary">
                      {conflictosDetectados.length === 0 
                        ? 'El expediente no presenta conflictos de intereses aparentes. Puede proceder con la aceptación del caso.' 
                        : 'Se encontraron posibles conflictos de intereses que requieren revisión antes de aceptar el caso.'
                      }
                    </p>
                  </div>
                </div>
              </div>

              {/* Lista de conflictos */}
              {conflictosDetectados.length > 0 && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-theme-primary">
                    Conflictos Detectados
                  </h3>
                  
                  {conflictosDetectados.map((conflicto, index) => (
                    <ConflictoCard key={conflicto.id || index} conflicto={conflicto} index={index} />
                  ))}
                </div>
              )}

              {/* Acciones */}
              <div className="flex flex-wrap items-center justify-end gap-4 pt-4 border-t border-theme">
                <button
                  onClick={() => {
                    setExpedienteId('');
                    setConflictosDetectados([]);
                    setAnalisisCompletado(false);
                    setMensajeError(null);
                  }}
                  className="px-4 py-2 text-theme-secondary hover:text-theme-primary transition-colors"
                >
                  Nueva Verificación
                </button>
                
                {permisos.puedeEjecutarAnalisis && (
                  <button
                    onClick={handleGuardarAnalisis}
                    disabled={isAnalizando}
                    className="flex items-center gap-2 px-6 py-2 bg-accent text-white rounded-lg hover:opacity-90 disabled:opacity-50 transition-opacity"
                  >
                    <RefreshCw className={`w-4 h-4 ${isAnalizando ? 'animate-spin' : ''}`} />
                    Guardar Análisis
                  </button>
                )}
              </div>

              {/* Mensaje de éxito al guardar */}
              <AnimatePresence>
                {analisisGuardado && (
                  <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-lg flex items-center gap-3 text-emerald-500"
                  >
                    <CheckCircle className="w-5 h-5" />
                    <span>Análisis guardado correctamente</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AppLayout>
  );
}

// ============================================
// COMPONENTES AUXILIARES
// ============================================

function ResumenCard({ 
  icon: Icon, 
  label, 
  value, 
  color 
}: { 
  icon: any; 
  label: string; 
  value: number; 
  color: 'rose' | 'amber' | 'emerald';
}) {
  const colorClasses = {
    rose: 'bg-rose-500/20 text-rose-500 border-rose-500/30',
    amber: 'bg-amber-500/20 text-amber-500 border-amber-500/30',
    emerald: 'bg-emerald-500/20 text-emerald-500 border-emerald-500/30'
  };

  return (
    <div className={`p-4 rounded-lg border ${colorClasses[color]}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm opacity-80 mb-1">{label}</p>
          <p className="text-3xl font-bold">{value}</p>
        </div>
        <Icon className="w-8 h-8 opacity-60" />
      </div>
    </div>
  );
}

function ConflictoCard({ conflicto, index }: { conflicto: Conflicto; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.1 }}
      className="bg-theme-secondary border border-theme rounded-lg p-6"
    >
      <div className="flex items-start gap-4">
        <div className="flex-shrink-0">
          <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
            conflicto.severidad === 'critica' ? 'bg-rose-500/20 text-rose-500' :
            conflicto.severidad === 'alta' ? 'bg-amber-500/20 text-amber-500' :
            'bg-blue-500/20 text-blue-500'
          }`}>
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>
        
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className={`px-3 py-1 text-xs font-medium rounded-full border ${getTipoConflictoColor(conflicto.tipoConflicto)}`}>
              {getTipoConflictoTexto(conflicto.tipoConflicto)}
            </span>
            <span className={`px-3 py-1 text-xs font-medium rounded-full border ${getSeveridadColor(conflicto.severidad)}`}>
              {conflicto.severidad.toUpperCase()}
            </span>
            {conflicto.score && (
              <span className="px-3 py-1 text-xs font-medium rounded-full bg-blue-500/20 text-blue-500 border border-blue-500/30">
                Score: {Math.round(conflicto.score)}%
              </span>
            )}
          </div>
          
          <p className="text-theme-primary mb-4">{conflicto.descripcion}</p>
          
          <div className="flex flex-wrap items-center gap-6 text-sm text-theme-secondary">
            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-theme-tertiary" />
              <span>
                <span className="text-accent">{conflicto.entidadA.nombre}</span>
              </span>
            </div>
            
            <ArrowRight className="w-4 h-4 text-theme-tertiary" />
            
            <div className="flex items-center gap-2">
              {conflicto.entidadB.tipo === 'parte_contraria' ? (
                <Building2 className="w-4 h-4 text-theme-tertiary" />
              ) : (
                <User className="w-4 h-4 text-theme-tertiary" />
              )}
              <span className="text-accent">{conflicto.entidadB.nombre}</span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
