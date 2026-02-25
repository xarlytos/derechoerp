import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  FileText, Download, Calendar, TrendingUp, TrendingDown,
  ShieldAlert, CheckCircle, AlertTriangle, Users, 
  ChevronRight, Filter, BarChart3, PieChart, Activity,
  AlertOctagon, Loader2, ArrowUpRight, ArrowDownRight
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { useConflictos } from '@/hooks/useConflictos';
import { conflictosService } from '@/services/conflictosService';
import type { Conflicto } from '@/types/conflictos';
import {
  getTipoConflictoColor,
  getSeveridadColor,
  getTipoConflictoTexto
} from '@/types/conflictos';

export default function ReporteConflictos() {
  const { permisos, isLoading: isLoadingHook } = useConflictos();
  
  const [fechaDesde, setFechaDesde] = useState<string>('');
  const [fechaHasta, setFechaHasta] = useState<string>('');
  const [reporte, setReporte] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [conflictosRecientes, setConflictosRecientes] = useState<Conflicto[]>([]);
  const [estadisticasPartes, setEstadisticasPartes] = useState<any>(null);

  // Cargar datos iniciales
  useEffect(() => {
    if (permisos.puedeVer) {
      cargarDatos();
    }
  }, [permisos.puedeVer]);

  const cargarDatos = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const [reporteData, conflictosData, statsPartes] = await Promise.all([
        conflictosService.obtenerReporte(
          fechaDesde ? new Date(fechaDesde) : undefined,
          fechaHasta ? new Date(fechaHasta) : undefined
        ),
        conflictosService.obtenerConflictos({ limit: 10 }),
        conflictosService.obtenerEstadisticasPartes()
      ]);
      
      setReporte(reporteData);
      setConflictosRecientes(conflictosData.slice(0, 5));
      setEstadisticasPartes(statsPartes);
    } catch (err) {
      setError('Error al cargar el reporte');
      console.error('Error cargando reporte:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerarReporte = () => {
    cargarDatos();
  };

  const handleExportarPDF = () => {
    // Implementar exportación a PDF
    alert('Funcionalidad de exportación a PDF en desarrollo');
  };

  if (!permisos.puedeVer) {
    return (
      <AppLayout title="Acceso Restringido">
        <div className="flex items-center justify-center h-full">
          <div className="text-center">
            <ShieldAlert className="w-16 h-16 text-slate-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-theme-primary mb-2">Acceso Restringido</h2>
            <p className="text-theme-secondary">No tiene permisos para ver reportes de conflictos.</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout title="Reporte de Conflictos">
      <div className="p-6 max-w-[1400px] mx-auto">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 text-sm text-theme-secondary mb-2">
              <span>Conflictos</span>
              <ChevronRight className="w-4 h-4" />
              <span className="text-accent font-medium">Reporte</span>
            </div>
            <h1 className="text-3xl font-bold text-theme-primary">Reporte de Conflictos</h1>
          </div>
          
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-theme-tertiary" />
              <input
                type="date"
                value={fechaDesde}
                onChange={(e) => setFechaDesde(e.target.value)}
                className="px-3 py-2 bg-theme-primary border border-theme rounded-lg text-sm text-theme-primary"
              />
              <span className="text-theme-secondary">a</span>
              <input
                type="date"
                value={fechaHasta}
                onChange={(e) => setFechaHasta(e.target.value)}
                className="px-3 py-2 bg-theme-primary border border-theme rounded-lg text-sm text-theme-primary"
              />
            </div>
            
            <button
              onClick={handleGenerarReporte}
              disabled={isLoading}
              className="flex items-center gap-2 px-4 py-2 bg-accent text-white rounded-lg hover:opacity-90 disabled:opacity-50 transition-opacity"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Filter className="w-4 h-4" />
              )}
              Generar
            </button>
            
            <button
              onClick={handleExportarPDF}
              className="flex items-center gap-2 px-4 py-2 bg-theme-secondary border border-theme rounded-lg text-theme-primary hover:bg-theme-hover transition-colors"
            >
              <Download className="w-4 h-4" />
              Exportar
            </button>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 p-4 bg-rose-500/10 border border-rose-500/30 rounded-lg text-rose-500">
            {error}
          </div>
        )}

        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <Loader2 className="w-8 h-8 text-accent animate-spin" />
          </div>
        ) : reporte ? (
          <div className="space-y-6">
            {/* KPIs Principales */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <KPICard
                icon={ShieldAlert}
                label="Total Conflictos"
                value={reporte.estadisticas.total}
                trend={reporte.tendencias.length > 1 ? calcularTendencia(reporte.tendencias, 'nuevos') : undefined}
                color="blue"
              />
              <KPICard
                icon={CheckCircle}
                label="Resueltos"
                value={reporte.estadisticas.resueltos}
                trend={reporte.tendencias.length > 1 ? calcularTendencia(reporte.tendencias, 'resueltos') : undefined}
                color="emerald"
              />
              <KPICard
                icon={AlertOctagon}
                label="Críticos"
                value={reporte.estadisticas.criticos}
                color="rose"
              />
              <KPICard
                icon={Users}
                label="Partes Registradas"
                value={estadisticasPartes?.total || 0}
                color="purple"
              />
            </div>

            {/* Gráficos y estadísticas */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Distribución por severidad */}
              <div className="lg:col-span-1 bg-theme-secondary border border-theme rounded-xl p-6">
                <div className="flex items-center gap-2 mb-6">
                  <PieChart className="w-5 h-5 text-accent" />
                  <h3 className="font-semibold text-theme-primary">Por Severidad</h3>
                </div>
                
                <div className="space-y-4">
                  <SeveridadBar 
                    label="Crítica" 
                    value={reporte.estadisticas.criticos} 
                    total={reporte.estadisticas.total}
                    color="bg-rose-500"
                  />
                  <SeveridadBar 
                    label="Alta" 
                    value={reporte.estadisticas.altos} 
                    total={reporte.estadisticas.total}
                    color="bg-amber-500"
                  />
                  <SeveridadBar 
                    label="Media" 
                    value={reporte.estadisticas.medios} 
                    total={reporte.estadisticas.total}
                    color="bg-blue-500"
                  />
                  <SeveridadBar 
                    label="Baja" 
                    value={reporte.estadisticas.bajos} 
                    total={reporte.estadisticas.total}
                    color="bg-emerald-500"
                  />
                </div>
              </div>

              {/* Distribución por tipo */}
              <div className="lg:col-span-1 bg-theme-secondary border border-theme rounded-xl p-6">
                <div className="flex items-center gap-2 mb-6">
                  <BarChart3 className="w-5 h-5 text-accent" />
                  <h3 className="font-semibold text-theme-primary">Por Tipo</h3>
                </div>
                
                <div className="space-y-3">
                  {reporte.conflictos.length > 0 ? (
                    Object.entries(contarPorTipo(reporte.conflictos)).map(([tipo, count]) => (
                      <div key={tipo} className="flex items-center justify-between p-3 bg-theme-primary rounded-lg">
                        <div className="flex items-center gap-3">
                          <span className={`w-3 h-3 rounded-full ${getTipoConflictoColor(tipo as any).split(' ')[0]}`} />
                          <span className="text-theme-primary">{getTipoConflictoTexto(tipo as any)}</span>
                        </div>
                        <span className="font-semibold text-theme-primary">{count as number}</span>
                      </div>
                    ))
                  ) : (
                    <p className="text-theme-secondary text-center py-8">No hay datos disponibles</p>
                  )}
                </div>
              </div>

              {/* Estado de validaciones */}
              <div className="lg:col-span-1 bg-theme-secondary border border-theme rounded-xl p-6">
                <div className="flex items-center gap-2 mb-6">
                  <Activity className="w-5 h-5 text-accent" />
                  <h3 className="font-semibold text-theme-primary">Estado</h3>
                </div>
                
                <div className="space-y-4">
                  <EstadoRow 
                    label="Detectados" 
                    value={reporte.estadisticas.detectados}
                    color="bg-blue-500"
                    total={reporte.estadisticas.total}
                  />
                  <EstadoRow 
                    label="En Análisis" 
                    value={reporte.estadisticas.enAnalisis}
                    color="bg-amber-500"
                    total={reporte.estadisticas.total}
                  />
                  <EstadoRow 
                    label="Resueltos" 
                    value={reporte.estadisticas.resueltos}
                    color="bg-emerald-500"
                    total={reporte.estadisticas.total}
                  />
                  <EstadoRow 
                    label="Descartados" 
                    value={reporte.estadisticas.descartados}
                    color="bg-slate-500"
                    total={reporte.estadisticas.total}
                  />
                </div>
              </div>
            </div>

            {/* Conflictos recientes */}
            <div className="bg-theme-secondary border border-theme rounded-xl p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-accent" />
                  <h3 className="font-semibold text-theme-primary">Conflictos Recientes</h3>
                </div>
                
                <a 
                  href="/conflictos" 
                  className="text-sm text-accent hover:underline flex items-center gap-1"
                >
                  Ver todos
                  <ChevronRight className="w-4 h-4" />
                </a>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-theme">
                      <th className="text-left text-xs font-medium text-theme-tertiary uppercase py-3 px-4">Expediente</th>
                      <th className="text-left text-xs font-medium text-theme-tertiary uppercase py-3 px-4">Tipo</th>
                      <th className="text-left text-xs font-medium text-theme-tertiary uppercase py-3 px-4">Severidad</th>
                      <th className="text-left text-xs font-medium text-theme-tertiary uppercase py-3 px-4">Entidades</th>
                      <th className="text-left text-xs font-medium text-theme-tertiary uppercase py-3 px-4">Fecha</th>
                      <th className="text-left text-xs font-medium text-theme-tertiary uppercase py-3 px-4">Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {conflictosRecientes.map((conflicto) => (
                      <tr key={conflicto.id} className="border-b border-theme/50 hover:bg-theme-primary/50">
                        <td className="py-3 px-4 text-theme-primary">{conflicto.expedienteId}</td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-1 text-xs rounded-full ${getTipoConflictoColor(conflicto.tipoConflicto)}`}>
                            {getTipoConflictoTexto(conflicto.tipoConflicto)}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-1 text-xs rounded-full ${getSeveridadColor(conflicto.severidad)}`}>
                            {conflicto.severidad}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-sm text-theme-secondary">
                          {conflicto.entidadA.nombre} → {conflicto.entidadB.nombre}
                        </td>
                        <td className="py-3 px-4 text-sm text-theme-secondary">
                          {new Date(conflicto.fechaDeteccion).toLocaleDateString('es-ES')}
                        </td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            conflicto.estado === 'resuelto' ? 'bg-emerald-500/20 text-emerald-500' :
                            conflicto.estado === 'en_analisis' ? 'bg-amber-500/20 text-amber-500' :
                            'bg-blue-500/20 text-blue-500'
                          }`}>
                            {conflicto.estado.replace('_', ' ')}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Tendencias */}
            {reporte.tendencias.length > 0 && (
              <div className="bg-theme-secondary border border-theme rounded-xl p-6">
                <div className="flex items-center gap-2 mb-6">
                  <TrendingUp className="w-5 h-5 text-accent" />
                  <h3 className="font-semibold text-theme-primary">Tendencias</h3>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  {reporte.tendencias.slice(-6).map((t: any, i: number) => (
                    <div key={i} className="p-4 bg-theme-primary rounded-lg text-center">
                      <p className="text-xs text-theme-tertiary mb-1">
                        {new Date(t.fecha).toLocaleDateString('es-ES', { month: 'short', day: 'numeric' })}
                      </p>
                      <div className="flex items-center justify-center gap-2">
                        <span className="text-lg font-bold text-rose-500">+{t.nuevos}</span>
                        <span className="text-lg font-bold text-emerald-500">-{t.resueltos}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-64 text-theme-secondary">
            <BarChart3 className="w-16 h-16 mb-4 opacity-50" />
            <p>Seleccione un rango de fechas y genere el reporte</p>
          </div>
        )}
      </div>
    </AppLayout>
  );
}

// ============================================
// COMPONENTES AUXILIARES
// ============================================

function KPICard({ 
  icon: Icon, 
  label, 
  value, 
  trend,
  color 
}: { 
  icon: any; 
  label: string; 
  value: number;
  trend?: { valor: number; positivo: boolean };
  color: 'blue' | 'emerald' | 'rose' | 'purple';
}) {
  const colorClasses = {
    blue: 'bg-blue-500/20 text-blue-500 border-blue-500/30',
    emerald: 'bg-emerald-500/20 text-emerald-500 border-emerald-500/30',
    rose: 'bg-rose-500/20 text-rose-500 border-rose-500/30',
    purple: 'bg-purple-500/20 text-purple-500 border-purple-500/30'
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`p-4 rounded-lg border ${colorClasses[color]}`}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm opacity-80 mb-1">{label}</p>
          <p className="text-2xl font-bold">{value}</p>
          
          {trend && (
            <div className={`flex items-center gap-1 text-xs mt-1 ${trend.positivo ? 'text-emerald-500' : 'text-rose-500'}`}>
              {trend.positivo ? (
                <ArrowUpRight className="w-3 h-3" />
              ) : (
                <ArrowDownRight className="w-3 h-3" />
              )}
              <span>{trend.valor}%</span>
            </div>
          )}
        </div>
        <Icon className="w-8 h-8 opacity-60" />
      </div>
    </motion.div>
  );
}

function SeveridadBar({ label, value, total, color }: { label: string; value: number; total: number; color: string }) {
  const porcentaje = total > 0 ? (value / total) * 100 : 0;
  
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <span className="text-sm text-theme-secondary">{label}</span>
        <span className="text-sm font-semibold text-theme-primary">{value}</span>
      </div>
      <div className="h-2 bg-theme-primary rounded-full overflow-hidden">
        <div 
          className={`h-full ${color} transition-all duration-500`}
          style={{ width: `${porcentaje}%` }}
        />
      </div>
    </div>
  );
}

function EstadoRow({ label, value, color, total }: { label: string; value: number; color: string; total: number }) {
  const porcentaje = total > 0 ? (value / total) * 100 : 0;
  
  return (
    <div className="flex items-center gap-4">
      <div className="flex-1">
        <div className="flex items-center justify-between mb-1">
          <span className="text-sm text-theme-secondary">{label}</span>
          <span className="text-sm font-semibold text-theme-primary">{value}</span>
        </div>
        <div className="h-2 bg-theme-primary rounded-full overflow-hidden">
          <div 
            className={`h-full ${color} rounded-full transition-all duration-500`}
            style={{ width: `${porcentaje}%` }}
          />
        </div>
      </div>
      <span className="text-xs text-theme-tertiary w-12 text-right">{Math.round(porcentaje)}%</span>
    </div>
  );
}

// ============================================
// FUNCIONES AUXILIARES
// ============================================

function calcularTendencia(tendencias: any[], campo: string): { valor: number; positivo: boolean } {
  if (tendencias.length < 2) return { valor: 0, positivo: true };
  
  const actual = tendencias[tendencias.length - 1][campo];
  const anterior = tendencias[tendencias.length - 2][campo];
  
  if (anterior === 0) return { valor: actual > 0 ? 100 : 0, positivo: actual >= anterior };
  
  const cambio = ((actual - anterior) / anterior) * 100;
  return { 
    valor: Math.abs(Math.round(cambio)), 
    positivo: cambio >= 0 
  };
}

function contarPorTipo(conflictos: Conflicto[]): Record<string, number> {
  const conteo: Record<string, number> = {};
  
  conflictos.forEach(c => {
    conteo[c.tipoConflicto] = (conteo[c.tipoConflicto] || 0) + 1;
  });
  
  return conteo;
}
