import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, Briefcase, Clock, DollarSign, Users, Calendar,
  FileText, Download, Filter, ChevronDown, BarChart3,
  Target, CheckCircle, AlertCircle, Loader2, PieChart,
  TrendingUp as TrendingUpIcon, Building2, Tag
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { useRole } from '@/hooks/useRole';
import { tiempoService, type RegistroTiempo } from '@/services/tiempoService';
import { useTareas } from '@/hooks/useTareas';

// Mock de expedientes
const EXPEDIENTES_MOCK = [
  { 
    id: 'exp-001', 
    numeroExpediente: 'EXP-2026-001', 
    titulo: 'Contrato de Confidencialidad TechCorp SL', 
    cliente: 'TechCorp SL',
    tipo: 'Mercantil',
    responsable: 'María García',
    estado: 'activo',
    tarifa: 150,
    presupuesto: 5000
  },
  { 
    id: 'exp-002', 
    numeroExpediente: 'EXP-2026-002', 
    titulo: 'Demanda Laboral - Despido Improcedente', 
    cliente: 'María García',
    tipo: 'Laboral',
    responsable: 'Juan López',
    estado: 'activo',
    tarifa: 120,
    presupuesto: 8000
  },
  { 
    id: 'exp-003', 
    numeroExpediente: 'EXP-2026-003', 
    titulo: 'Fusión y Adquisición InnovateLab SA', 
    cliente: 'InnovateLab SA',
    tipo: 'Mercantil',
    responsable: 'María García',
    estado: 'activo',
    tarifa: 200,
    presupuesto: 25000
  },
  { 
    id: 'exp-004', 
    numeroExpediente: 'EXP-2026-004', 
    titulo: 'Protección Propiedad Intelectual', 
    cliente: 'GlobalTech Inc',
    tipo: 'Propiedad Intelectual',
    responsable: 'Ana Rodríguez',
    estado: 'activo',
    tarifa: 180,
    presupuesto: 12000
  },
  { 
    id: 'exp-005', 
    numeroExpediente: 'EXP-2026-005', 
    titulo: 'Reclamación Deuda Comercial', 
    cliente: 'Construcciones Martínez SL',
    tipo: 'Civil',
    responsable: 'Juan López',
    estado: 'activo',
    tarifa: 120,
    presupuesto: 3500
  },
];

// Mock de usuarios
const USUARIOS_MOCK = [
  { id: 'abogado_senior_1', nombre: 'María', apellido1: 'García' },
  { id: 'abogado_junior_1', nombre: 'Juan', apellido1: 'López' },
  { id: 'abogado_junior_2', nombre: 'Ana', apellido1: 'Rodríguez' },
  { id: 'paralegal_1', nombre: 'Pedro', apellido1: 'Sánchez' },
];

interface ReporteData {
  expediente: typeof EXPEDIENTES_MOCK[0];
  periodo: { desde: string; hasta: string };
  registros: RegistroTiempo[];
  estadisticas: {
    totalHoras: number;
    horasFacturables: number;
    totalIngresos: number;
    numAbogados: number;
    horasPorAbogado: Record<string, number>;
    progresoPresupuesto: number;
  };
}

export default function ReporteProyecto() {
  const navigate = useNavigate();
  const { role } = useRole();
  const { estadisticas: tareasStats } = useTareas();
  
  const [selectedExpediente, setSelectedExpediente] = useState('');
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

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const generarReporte = async () => {
    if (!selectedExpediente) {
      showToast('Selecciona un expediente', 'error');
      return;
    }

    setIsLoading(true);
    try {
      const expediente = EXPEDIENTES_MOCK.find(e => e.id === selectedExpediente);
      if (!expediente) return;

      // Obtener registros del expediente
      const response = await tiempoService.listarRegistros({
        expediente_id: selectedExpediente,
        fecha_desde: fechaDesde,
        fecha_hasta: fechaHasta,
        limit: 1000,
      });

      const registros = response.data;
      
      // Calcular estadísticas
      const totalHoras = registros.reduce((acc, r) => acc + r.horas, 0);
      const horasFacturables = registros.filter(r => r.facturable).reduce((acc, r) => acc + r.horas, 0);
      const totalIngresos = registros.filter(r => r.facturable).reduce((acc, r) => acc + (r.horas * (r.tarifa || 0)), 0);
      
      // Horas por abogado
      const horasPorAbogado: Record<string, number> = {};
      registros.forEach(r => {
        const nombre = r.usuario ? `${r.usuario.nombre} ${r.usuario.apellido1}` : 'Desconocido';
        horasPorAbogado[nombre] = (horasPorAbogado[nombre] || 0) + r.horas;
      });

      const numAbogados = Object.keys(horasPorAbogado).length;
      const progresoPresupuesto = expediente.presupuesto > 0 
        ? (totalIngresos / expediente.presupuesto) * 100 
        : 0;

      setReporteData({
        expediente,
        periodo: { desde: fechaDesde, hasta: fechaHasta },
        registros,
        estadisticas: {
          totalHoras,
          horasFacturables,
          totalIngresos,
          numAbogados,
          horasPorAbogado,
          progresoPresupuesto,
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
    setTimeout(() => {
      showToast('Reporte exportado correctamente');
    }, 1500);
  };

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

  const getEstadoColor = (estado: string) => {
    switch (estado) {
      case 'activo': return 'text-emerald-400 bg-emerald-500/20';
      case 'cerrado': return 'text-slate-400 bg-slate-500/20';
      case 'pendiente': return 'text-amber-400 bg-amber-500/20';
      default: return 'text-theme-secondary bg-theme-tertiary';
    }
  };

  return (
    <AppLayout title="Reporte por Proyecto" subtitle="Análisis de tiempo por expediente">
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
              <p className="text-sm text-theme-secondary">Selecciona el expediente y el período</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-theme-primary mb-2">
                <Briefcase className="w-4 h-4 inline mr-1" /> Expediente
              </label>
              <select
                value={selectedExpediente}
                onChange={(e) => setSelectedExpediente(e.target.value)}
                className="w-full px-4 py-3 bg-theme-tertiary/50 border border-theme rounded-xl text-theme-primary focus:outline-none focus:border-accent transition-colors"
              >
                <option value="">Seleccionar expediente...</option>
                {EXPEDIENTES_MOCK.map(exp => (
                  <option key={exp.id} value={exp.id}>
                    {exp.numeroExpediente} - {exp.titulo.substring(0, 40)}...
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
                    <Briefcase className="w-8 h-8 text-accent" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h2 className="text-2xl font-bold text-theme-primary">
                        {reporteData.expediente.numeroExpediente}
                      </h2>
                      <span className={`px-2 py-1 rounded-lg text-xs font-medium ${getEstadoColor(reporteData.expediente.estado)}`}>
                        {reporteData.expediente.estado}
                      </span>
                    </div>
                    <p className="text-theme-secondary">
                      {reporteData.expediente.titulo}
                    </p>
                    <div className="flex items-center gap-4 mt-2 text-sm text-theme-tertiary">
                      <span className="flex items-center gap-1">
                        <Building2 className="w-4 h-4" />
                        {reporteData.expediente.cliente}
                      </span>
                      <span className="flex items-center gap-1">
                        <Tag className="w-4 h-4" />
                        {reporteData.expediente.tipo}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        {reporteData.periodo.desde} - {reporteData.periodo.hasta}
                      </span>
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
                  <Users className="w-4 h-4 text-purple-400" />
                  <span className="text-sm text-theme-secondary">Abogados</span>
                </div>
                <div className="text-2xl font-bold text-theme-primary">
                  {reporteData.estadisticas.numAbogados}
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
                  {reporteData.estadisticas.totalHoras > 0 
                    ? ((reporteData.estadisticas.horasFacturables / reporteData.estadisticas.totalHoras) * 100).toFixed(1)
                    : 0}%
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35 }}
                className="bg-theme-card border border-theme rounded-2xl p-5"
              >
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUpIcon className="w-4 h-4 text-cyan-400" />
                  <span className="text-sm text-theme-secondary">% Presupuesto</span>
                </div>
                <div className={`text-2xl font-bold ${reporteData.estadisticas.progresoPresupuesto > 100 ? 'text-red-400' : 'text-theme-primary'}`}>
                  {reporteData.estadisticas.progresoPresupuesto.toFixed(1)}%
                </div>
              </motion.div>
            </div>

            {/* Progreso del presupuesto */}
            <div className="bg-theme-card border border-theme rounded-2xl p-6">
              <h3 className="text-lg font-bold text-theme-primary mb-4 flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-accent" />
                Progreso del Presupuesto
              </h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-theme-secondary">Presupuesto:</span>
                  <span className="text-theme-primary font-medium">{formatCurrency(reporteData.expediente.presupuesto)}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-theme-secondary">Consumido:</span>
                  <span className="text-theme-primary font-medium">{formatCurrency(reporteData.estadisticas.totalIngresos)}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-theme-secondary">Restante:</span>
                  <span className={`font-medium ${reporteData.expediente.presupuesto - reporteData.estadisticas.totalIngresos < 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                    {formatCurrency(reporteData.expediente.presupuesto - reporteData.estadisticas.totalIngresos)}
                  </span>
                </div>
                <div className="h-4 bg-theme-tertiary rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      reporteData.estadisticas.progresoPresupuesto > 100 
                        ? 'bg-red-500' 
                        : reporteData.estadisticas.progresoPresupuesto > 75 
                          ? 'bg-amber-500' 
                          : 'bg-emerald-500'
                    }`}
                    style={{ width: `${Math.min(reporteData.estadisticas.progresoPresupuesto, 100)}%` }}
                  />
                </div>
                <div className="text-center text-xs text-theme-tertiary">
                  {reporteData.estadisticas.progresoPresupuesto.toFixed(1)}% del presupuesto utilizado
                </div>
              </div>
            </div>

            {/* Distribución por abogado */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Horas por abogado */}
              <div className="bg-theme-card border border-theme rounded-2xl overflow-hidden">
                <div className="p-6 border-b border-theme">
                  <h3 className="text-lg font-bold text-theme-primary flex items-center gap-2">
                    <Users className="w-5 h-5 text-accent" />
                    Tiempo por Abogado
                  </h3>
                </div>
                
                <div className="divide-y divide-theme">
                  {Object.entries(reporteData.estadisticas.horasPorAbogado).length === 0 ? (
                    <div className="p-8 text-center text-theme-secondary">
                      <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
                      <p>No hay registros de abogados</p>
                    </div>
                  ) : (
                    Object.entries(reporteData.estadisticas.horasPorAbogado)
                      .sort(([,a], [,b]) => b - a)
                      .map(([nombre, horas], index) => (
                        <motion.div
                          key={nombre}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.05 }}
                          className="p-4 hover:bg-theme-tertiary/20 transition-colors"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-accent/20 rounded-full flex items-center justify-center">
                                <span className="text-accent font-medium">{nombre.charAt(0)}</span>
                              </div>
                              <div>
                                <div className="font-medium text-theme-primary">{nombre}</div>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="text-theme-primary font-medium">{formatHoras(horas)}</div>
                              <div className="text-xs text-theme-tertiary">
                                {reporteData.estadisticas.totalHoras > 0 
                                  ? ((horas / reporteData.estadisticas.totalHoras) * 100).toFixed(1) 
                                  : 0}%
                              </div>
                            </div>
                          </div>
                          <div className="mt-2 h-2 bg-theme-tertiary rounded-full overflow-hidden">
                            <div
                              className="h-full bg-accent rounded-full"
                              style={{
                                width: `${reporteData.estadisticas.totalHoras > 0
                                  ? (horas / reporteData.estadisticas.totalHoras) * 100
                                  : 0}%`
                              }}
                            />
                          </div>
                        </motion.div>
                      ))
                  )}
                </div>
              </div>

              {/* Registros recientes */}
              <div className="bg-theme-card border border-theme rounded-2xl overflow-hidden">
                <div className="p-6 border-b border-theme">
                  <h3 className="text-lg font-bold text-theme-primary flex items-center gap-2">
                    <FileText className="w-5 h-5 text-accent" />
                    Registros Recientes
                  </h3>
                </div>
                
                <div className="divide-y divide-theme max-h-96 overflow-y-auto">
                  {reporteData.registros.length === 0 ? (
                    <div className="p-8 text-center text-theme-secondary">
                      <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
                      <p>No hay registros en este período</p>
                    </div>
                  ) : (
                    reporteData.registros.slice(0, 10).map((registro, index) => (
                      <motion.div
                        key={registro.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="p-4 hover:bg-theme-tertiary/20 transition-colors"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-medium text-theme-primary truncate">
                              {registro.descripcion}
                            </div>
                            <div className="flex items-center gap-3 text-xs text-theme-tertiary mt-1">
                              <span>{registro.fecha}</span>
                              {registro.usuario && (
                                <span>{registro.usuario.nombre} {registro.usuario.apellido1}</span>
                              )}
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-theme-primary font-medium">{formatHoras(registro.horas)}</div>
                            {registro.facturable && registro.tarifa && (
                              <div className="text-xs text-emerald-400">
                                {formatCurrency(registro.horas * registro.tarifa)}
                              </div>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    ))
                  )}
                </div>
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
