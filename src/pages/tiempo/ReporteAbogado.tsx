import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, User, Clock, DollarSign, TrendingUp, Calendar,
  FileText, Download, Filter, ChevronDown, BarChart3,
  Briefcase, Target, CheckCircle, AlertCircle, Loader2,
  PieChart, TrendingUp as TrendingUpIcon, Users
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { useRole } from '@/hooks/useRole';
import { tiempoService, type ResumenAbogado } from '@/services/tiempoService';
import { useTareas } from '@/hooks/useTareas';
import type { UserRole } from '@/types/roles';

// Mock de abogados para selección
const ABOGADOS_MOCK = [
  { id: 'abogado_senior_1', nombre: 'María', apellido1: 'García', apellido2: 'López', rol: 'abogado_senior', especialidad: 'Civil y Mercantil', tarifa: 180 },
  { id: 'abogado_junior_1', nombre: 'Juan', apellido1: 'López', apellido2: 'Martínez', rol: 'abogado_junior', especialidad: 'Laboral', tarifa: 120 },
  { id: 'abogado_junior_2', nombre: 'Ana', apellido1: 'Rodríguez', apellido2: 'Sánchez', rol: 'abogado_junior', especialidad: 'Penal', tarifa: 100 },
  { id: 'paralegal_1', nombre: 'Pedro', apellido1: 'Sánchez', apellido2: 'Gómez', rol: 'paralegal', especialidad: 'Administrativo', tarifa: 80 },
];

interface ReporteData {
  abogado: typeof ABOGADOS_MOCK[0];
  periodo: { desde: string; hasta: string };
  resumen: ResumenAbogado | null;
  estadisticas: {
    totalHoras: number;
    horasFacturables: number;
    totalIngresos: number;
    promedioDiario: number;
    eficiencia: number;
    casosActivos: number;
  };
}

export default function ReporteAbogado() {
  const navigate = useNavigate();
  const { role } = useRole();
  const { estadisticas: tareasStats } = useTareas();
  
  const [selectedAbogado, setSelectedAbogado] = useState('');
  const [fechaDesde, setFechaDesde] = useState('');
  const [fechaHasta, setFechaHasta] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [reporteData, setReporteData] = useState<ReporteData | null>(null);
  const [toast, setToast] = useState<{message: string; type: 'success' | 'error'} | null>(null);

  // Set default dates on mount
  useEffect(() => {
    const hoy = new Date();
    const inicioMes = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
    setFechaHasta(hoy.toISOString().split('T')[0]);
    setFechaDesde(inicioMes.toISOString().split('T')[0]);
  }, []);

  const getCurrentUserId = (userRole: UserRole): string => {
    const userIds: Record<UserRole, string> = {
      super_admin: 'super_admin',
      socio: 'socio_1',
      abogado_senior: 'abogado_senior_1',
      abogado_junior: 'abogado_junior_1',
      paralegal: 'paralegal_1',
      secretario: 'secretario_1',
      administrador: 'administrador_1',
      contador: 'contador_1',
      recepcionista: 'recepcionista_1',
    };
    return userIds[userRole] || 'unknown';
  };

  // Set current user as default for non-admin roles
  useEffect(() => {
    if (role !== 'super_admin' && role !== 'socio') {
      const currentUserId = getCurrentUserId(role);
      const currentUser = ABOGADOS_MOCK.find(a => a.id === currentUserId);
      if (currentUser) {
        setSelectedAbogado(currentUserId);
      }
    }
  }, [role]);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const generarReporte = async () => {
    if (!selectedAbogado) {
      showToast('Selecciona un abogado', 'error');
      return;
    }

    setIsLoading(true);
    try {
      const abogado = ABOGADOS_MOCK.find(a => a.id === selectedAbogado);
      if (!abogado) return;

      const resumen = await tiempoService.getResumenAbogado(selectedAbogado, {
        fecha_desde: fechaDesde,
        fecha_hasta: fechaHasta,
      });

      // Calcular estadísticas
      const totalHoras = resumen.totalHoras;
      const horasFacturables = resumen.totalHorasFacturables;
      const totalIngresos = horasFacturables * abogado.tarifa;
      const diasTrabajados = resumen.porExpediente.length > 0 ? resumen.porExpediente.length : 1;
      const promedioDiario = totalHoras / diasTrabajados;
      const eficiencia = totalHoras > 0 ? (horasFacturables / totalHoras) * 100 : 0;
      const casosActivos = resumen.porExpediente.filter(e => e.horas > 0).length;

      setReporteData({
        abogado,
        periodo: { desde: fechaDesde, hasta: fechaHasta },
        resumen,
        estadisticas: {
          totalHoras,
          horasFacturables,
          totalIngresos,
          promedioDiario,
          eficiencia,
          casosActivos,
        },
      });

      showToast('Reporte generado correctamente');
    } catch (error) {
      console.error('Error generando reporte:', error);
      showToast('Error al generar el reporte', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const exportarReporte = () => {
    showToast('Exportando reporte...');
    // Aquí iría la lógica de exportación real
    setTimeout(() => {
      showToast('Reporte exportado correctamente');
    }, 1500);
  };

  const canViewAll = role === 'super_admin' || role === 'socio';

  const formatHoras = (horas: number) => {
    const h = Math.floor(horas);
    const m = Math.round((horas - h) * 60);
    return m > 0 ? `${h}h ${m}m` : `${h}h`;
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <AppLayout title="Reporte por Abogado" subtitle="Análisis de tiempo y productividad">
      <main className="flex-1 overflow-y-auto p-6 lg:p-8 bg-theme-primary">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <button
            onClick={() => navigate('/tiempo/informes')}
            className="flex items-center gap-2 text-theme-secondary hover:text-accent transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver a Informes</span>
          </button>
        </motion.div>

        {/* Filtros */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-theme-card border border-theme rounded-2xl p-6 mb-6"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-accent/20 rounded-xl flex items-center justify-center">
              <Filter className="w-6 h-6 text-accent" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-theme-primary">Filtros del Reporte</h2>
              <p className="text-sm text-theme-secondary">Selecciona el abogado y el período</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-theme-primary mb-2">
                <User className="w-4 h-4 inline mr-1" /> Abogado
              </label>
              <select
                value={selectedAbogado}
                onChange={(e) => setSelectedAbogado(e.target.value)}
                disabled={!canViewAll}
                className="w-full px-4 py-3 bg-theme-tertiary/50 border border-theme rounded-xl text-theme-primary focus:outline-none focus:border-accent transition-colors disabled:opacity-50"
              >
                <option value="">Seleccionar abogado...</option>
                {ABOGADOS_MOCK.map(abogado => (
                  <option key={abogado.id} value={abogado.id}>
                    {abogado.nombre} {abogado.apellido1} - {abogado.especialidad}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-theme-primary mb-2">
                <Calendar className="w-4 h-4 inline mr-1" /> Desde
              </label>
              <input
                type="date"
                value={fechaDesde}
                onChange={(e) => setFechaDesde(e.target.value)}
                className="w-full px-4 py-3 bg-theme-tertiary/50 border border-theme rounded-xl text-theme-primary focus:outline-none focus:border-accent transition-colors"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-theme-primary mb-2">
                Hasta
              </label>
              <input
                type="date"
                value={fechaHasta}
                onChange={(e) => setFechaHasta(e.target.value)}
                className="w-full px-4 py-3 bg-theme-tertiary/50 border border-theme rounded-xl text-theme-primary focus:outline-none focus:border-accent transition-colors"
              />
            </div>

            <div className="flex items-end">
              <button
                onClick={generarReporte}
                disabled={isLoading}
                className="w-full py-3 bg-accent text-slate-950 font-medium rounded-xl hover:bg-amber-400 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Generando...
                  </>
                ) : (
                  <>
                    <BarChart3 className="w-5 h-5" />
                    Generar Reporte
                  </>
                )}
              </button>
            </div>
          </div>
        </motion.div>

        {/* Reporte */}
        {reporteData && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Header del reporte */}
            <div className="bg-theme-card border border-theme rounded-2xl p-6">
              <div className="flex items-start justify-between flex-wrap gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-accent/20 rounded-2xl flex items-center justify-center">
                    <User className="w-8 h-8 text-accent" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-theme-primary">
                      {reporteData.abogado.nombre} {reporteData.abogado.apellido1}
                    </h2>
                    <p className="text-theme-secondary">
                      {reporteData.abogado.especialidad} • Tarifa: {formatCurrency(reporteData.abogado.tarifa)}/h
                    </p>
                    <div className="flex items-center gap-2 mt-2 text-sm text-theme-tertiary">
                      <Calendar className="w-4 h-4" />
                      {reporteData.periodo.desde} - {reporteData.periodo.hasta}
                    </div>
                  </div>
                </div>
                
                <button
                  onClick={exportarReporte}
                  className="flex items-center gap-2 px-4 py-2 bg-theme-tertiary text-theme-primary rounded-xl hover:bg-theme-hover transition-colors"
                >
                  <Download className="w-4 h-4" />
                  Exportar
                </button>
              </div>
            </div>

            {/* KPIs */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-theme-card border border-theme rounded-2xl p-5"
              >
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="w-4 h-4 text-blue-400" />
                  <span className="text-sm text-theme-secondary">Total Horas</span>
                </div>
                <div className="text-2xl font-bold text-theme-primary">
                  {formatHoras(reporteData.estadisticas.totalHoras)}
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
                className="bg-theme-card border border-theme rounded-2xl p-5"
              >
                <div className="flex items-center gap-2 mb-2">
                  <DollarSign className="w-4 h-4 text-emerald-400" />
                  <span className="text-sm text-theme-secondary">Facturables</span>
                </div>
                <div className="text-2xl font-bold text-theme-primary">
                  {formatHoras(reporteData.estadisticas.horasFacturables)}
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-theme-card border border-theme rounded-2xl p-5"
              >
                <div className="flex items-center gap-2 mb-2">
                  <DollarSign className="w-4 h-4 text-accent" />
                  <span className="text-sm text-theme-secondary">Ingresos</span>
                </div>
                <div className="text-2xl font-bold text-theme-primary">
                  {formatCurrency(reporteData.estadisticas.totalIngresos)}
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
                className="bg-theme-card border border-theme rounded-2xl p-5"
              >
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUpIcon className="w-4 h-4 text-purple-400" />
                  <span className="text-sm text-theme-secondary">Promedio/Día</span>
                </div>
                <div className="text-2xl font-bold text-theme-primary">
                  {formatHoras(reporteData.estadisticas.promedioDiario)}
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-theme-card border border-theme rounded-2xl p-5"
              >
                <div className="flex items-center gap-2 mb-2">
                  <Target className="w-4 h-4 text-amber-400" />
                  <span className="text-sm text-theme-secondary">Eficiencia</span>
                </div>
                <div className="text-2xl font-bold text-theme-primary">
                  {reporteData.estadisticas.eficiencia.toFixed(1)}%
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35 }}
                className="bg-theme-card border border-theme rounded-2xl p-5"
              >
                <div className="flex items-center gap-2 mb-2">
                  <Briefcase className="w-4 h-4 text-cyan-400" />
                  <span className="text-sm text-theme-secondary">Casos Activos</span>
                </div>
                <div className="text-2xl font-bold text-theme-primary">
                  {reporteData.estadisticas.casosActivos}
                </div>
              </motion.div>
            </div>

            {/* Distribución por expediente */}
            <div className="bg-theme-card border border-theme rounded-2xl overflow-hidden">
              <div className="p-6 border-b border-theme">
                <h3 className="text-lg font-bold text-theme-primary flex items-center gap-2">
                  <Briefcase className="w-5 h-5 text-accent" />
                  Tiempo por Expediente
                </h3>
              </div>
              
              <div className="divide-y divide-theme">
                {reporteData.resumen?.porExpediente.length === 0 ? (
                  <div className="p-8 text-center text-theme-secondary">
                    <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
                    <p>No hay registros en este período</p>
                  </div>
                ) : (
                  reporteData.resumen?.porExpediente.map((exp, index) => (
                    <motion.div
                      key={exp.expedienteId || index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="p-4 hover:bg-theme-tertiary/20 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-theme-primary truncate">
                            {exp.expediente?.numeroExpediente || 'Sin expediente'}
                          </div>
                          <div className="text-sm text-theme-secondary">
                            {exp.expediente?.cliente?.nombre || 'Cliente no asignado'}
                          </div>
                        </div>
                        <div className="flex items-center gap-6 text-right">
                          <div>
                            <div className="text-theme-primary font-medium">{formatHoras(exp.horas)}</div>
                            <div className="text-xs text-theme-tertiary">horas</div>
                          </div>
                          <div className="w-32">
                            <div className="h-2 bg-theme-tertiary rounded-full overflow-hidden">
                              <div
                                className="h-full bg-accent rounded-full"
                                style={{
                                  width: `${reporteData.estadisticas.totalHoras > 0
                                    ? (exp.horas / reporteData.estadisticas.totalHoras) * 100
                                    : 0}%`
                                }}
                              />
                            </div>
                            <div className="text-xs text-theme-tertiary mt-1">
                              {reporteData.estadisticas.totalHoras > 0
                                ? ((exp.horas / reporteData.estadisticas.totalHoras) * 100).toFixed(1)
                                : 0}%
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            </div>
          </motion.div>
        )}

        {/* Toast */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={toast ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
          className={`fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl shadow-lg flex items-center gap-3 ${
            toast?.type === 'success' ? 'bg-emerald-500' : 'bg-red-500'
          } text-slate-950 font-medium`}
        >
          {toast?.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
          {toast?.message}
        </motion.div>
      </main>
    </AppLayout>
  );
}
