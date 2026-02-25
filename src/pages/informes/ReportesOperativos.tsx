// M9 - Informes y BI: Reportes Operativos
// Análisis operacional del bufete

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Briefcase, Users, Clock, Target, TrendingUp, TrendingDown,
  BarChart3, PieChart, Download, Calendar, ArrowUpRight,
  Loader2, Activity, FileText, CheckCircle, AlertCircle,
  Clock3, Percent, RefreshCw, Filter
} from 'lucide-react';
import { useToast } from '@/components/ui/Toast';
import { AppLayout } from '@/components/layout/AppLayout';
import { useRole } from '@/hooks/useRole';
import { reportsService, OperationalMetrics } from '@/services/reportsService';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line, PieChart as RePieChart, Pie, Cell
} from 'recharts';

const COLORS = ['#10B981', '#3B82F6', '#F59E0B', '#EF4444', '#8B5CF6'];

export default function ReportesOperativos() {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [periodo, setPeriodo] = useState('month');
  const [tipoReporte, setTipoReporte] = useState<'casos' | 'clientes' | 'productividad'>('casos');
  const [vista, setVista] = useState<'dashboard' | 'detalle'>('dashboard');
  
  // Datos de la API
  const [metrics, setMetrics] = useState<OperationalMetrics | null>(null);
  const [reporteDetalle, setReporteDetalle] = useState<{
    data: Array<Record<string, number | string>>;
    summary: Record<string, number>;
  } | null>(null);

  // Datos mock para gráficos
  const [casosPorMes] = useState([
    { mes: 'Ene', nuevos: 12, cerrados: 8, activos: 45 },
    { mes: 'Feb', nuevos: 15, cerrados: 10, activos: 50 },
    { mes: 'Mar', nuevos: 18, cerrados: 12, activos: 56 },
    { mes: 'Abr', nuevos: 14, cerrados: 9, activos: 61 },
    { mes: 'May', nuevos: 20, cerrados: 15, activos: 66 },
    { mes: 'Jun', nuevos: 22, cerrados: 18, activos: 70 },
  ]);

  const [distribucionCasos] = useState([
    { name: 'Civil', value: 35, color: '#10B981' },
    { name: 'Penal', value: 25, color: '#3B82F6' },
    { name: 'Laboral', value: 20, color: '#F59E0B' },
    { name: 'Mercantil', value: 15, color: '#8B5CF6' },
    { name: 'Otros', value: 5, color: '#EF4444' },
  ]);

  // Cargar datos
  const cargarDatos = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const [metricsData, detalleData] = await Promise.all([
        reportsService.getOperationalMetrics(periodo),
        reportsService.getOperationalReport({
          fechaDesde: '2024-01-01',
          fechaHasta: '2024-12-31',
          tipo: tipoReporte,
        }),
      ]);

      setMetrics(metricsData);
      setReporteDetalle(detalleData);
    } catch (error) {
      console.error('Error cargando reportes operativos:', error);
      showToast({
        type: 'error',
        title: 'Error',
        message: 'No se pudieron cargar los reportes operativos',
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, [periodo, tipoReporte]);

  const handleExportar = async (formato: 'pdf' | 'excel') => {
    try {
      const blob = await reportsService.exportReport('operational', formato, { 
        period: periodo,
        type: tipoReporte,
      });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Reporte_Operativo_${tipoReporte}_${periodo}.${formato}`;
      a.click();
      window.URL.revokeObjectURL(url);
      
      showToast({
        type: 'success',
        title: 'Éxito',
        message: `Reporte exportado en formato ${formato.toUpperCase()}`,
      });
    } catch (error) {
      showToast({
        type: 'error',
        title: 'Error',
        message: 'No se pudo exportar el reporte',
      });
    }
  };

  const formatPercent = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  return (
    <AppLayout title="Reportes Operativos" subtitle="Análisis operacional del bufete">
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-theme-primary">Reportes Operativos</h1>
            <p className="text-theme-secondary mt-1">
              Métricas de casos, clientes y productividad
            </p>
          </div>
          
          <div className="flex flex-wrap items-center gap-3">
            {/* Selector de período */}
            <select
              value={periodo}
              onChange={(e) => setPeriodo(e.target.value)}
              className="px-4 py-2 bg-theme-tertiary border border-theme rounded-xl text-theme-primary"
            >
              <option value="month">Este mes</option>
              <option value="quarter">Este trimestre</option>
              <option value="year">Este año</option>
            </select>

            {/* Selector de tipo */}
            <select
              value={tipoReporte}
              onChange={(e) => setTipoReporte(e.target.value as any)}
              className="px-4 py-2 bg-theme-tertiary border border-theme rounded-xl text-theme-primary"
            >
              <option value="casos">Casos</option>
              <option value="clientes">Clientes</option>
              <option value="productividad">Productividad</option>
            </select>

            {/* Selector de vista */}
            <div className="flex bg-theme-tertiary rounded-xl p-1">
              <button
                onClick={() => setVista('dashboard')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  vista === 'dashboard'
                    ? 'bg-accent text-white'
                    : 'text-theme-secondary hover:text-theme-primary'
                }`}
              >
                Dashboard
              </button>
              <button
                onClick={() => setVista('detalle')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  vista === 'detalle'
                    ? 'bg-accent text-white'
                    : 'text-theme-secondary hover:text-theme-primary'
                }`}
              >
                Detalle
              </button>
            </div>

            {/* Botón refrescar */}
            <button
              onClick={() => cargarDatos(true)}
              disabled={refreshing}
              className="p-2 text-theme-secondary hover:text-theme-primary hover:bg-theme-tertiary rounded-xl transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-5 h-5 ${refreshing ? 'animate-spin' : ''}`} />
            </button>

            {/* Exportar */}
            <button
              onClick={() => handleExportar('pdf')}
              className="flex items-center gap-2 px-4 py-2 bg-accent text-white font-medium rounded-xl hover:bg-accent-hover transition-colors"
            >
              <Download className="w-4 h-4" />
              Exportar
            </button>
          </div>
        </div>

        {vista === 'dashboard' && metrics && (
          <>
            {/* KPIs Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-theme-card border border-theme rounded-xl p-6"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-theme-secondary">Casos Activos</p>
                    <h3 className="text-2xl font-bold text-theme-primary mt-1">
                      {metrics.cases.active}
                    </h3>
                    <div className="flex items-center gap-1 mt-2 text-sm">
                      <span className="text-emerald-400">
                        <ArrowUpRight className="w-4 h-4 inline" />
                        {metrics.cases.new} nuevos
                      </span>
                    </div>
                  </div>
                  <div className="p-3 bg-blue-500/10 rounded-xl">
                    <Briefcase className="w-6 h-6 text-blue-400" />
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-theme-card border border-theme rounded-xl p-6"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-theme-secondary">Casos Cerrados</p>
                    <h3 className="text-2xl font-bold text-theme-primary mt-1">
                      {metrics.cases.closed}
                    </h3>
                    <div className="mt-2 text-sm text-theme-muted">
                      {metrics.cases.averageResolutionTime} días promedio
                    </div>
                  </div>
                  <div className="p-3 bg-emerald-500/10 rounded-xl">
                    <CheckCircle className="w-6 h-6 text-emerald-400" />
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-theme-card border border-theme rounded-xl p-6"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-theme-secondary">Tasa de Retención</p>
                    <h3 className="text-2xl font-bold text-theme-primary mt-1">
                      {formatPercent(metrics.clients.retentionRate)}
                    </h3>
                    <div className="mt-2 text-sm text-theme-muted">
                      {metrics.clients.total} clientes totales
                    </div>
                  </div>
                  <div className="p-3 bg-purple-500/10 rounded-xl">
                    <Users className="w-6 h-6 text-purple-400" />
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-theme-card border border-theme rounded-xl p-6"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-theme-secondary">Satisfacción Cliente</p>
                    <h3 className="text-2xl font-bold text-theme-primary mt-1">
                      {metrics.clients.satisfaction.toFixed(1)}/5
                    </h3>
                    <div className="flex items-center gap-1 mt-2">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <svg
                          key={i}
                          className={`w-4 h-4 ${
                            i < Math.round(metrics.clients.satisfaction)
                              ? 'text-amber-400'
                              : 'text-theme-tertiary'
                          }`}
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                      ))}
                    </div>
                  </div>
                  <div className="p-3 bg-amber-500/10 rounded-xl">
                    <Target className="w-6 h-6 text-amber-400" />
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Gráficos */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Evolución de Casos */}
              <div className="bg-theme-card border border-theme rounded-xl p-6">
                <h3 className="text-lg font-semibold text-theme-primary mb-4">Evolución de Casos</h3>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={casosPorMes}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.1)" />
                      <XAxis 
                        dataKey="mes"
                        stroke="#64748b"
                        tick={{ fill: '#64748b' }}
                      />
                      <YAxis 
                        stroke="#64748b"
                        tick={{ fill: '#64748b' }}
                      />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'rgba(30, 41, 59, 0.9)',
                          border: '1px solid rgba(148, 163, 184, 0.2)',
                          borderRadius: '8px',
                        }}
                      />
                      <Legend />
                      <Bar dataKey="nuevos" name="Nuevos" fill="#3B82F6" />
                      <Bar dataKey="cerrados" name="Cerrados" fill="#10B981" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Distribución por Tipo */}
              <div className="bg-theme-card border border-theme rounded-xl p-6">
                <h3 className="text-lg font-semibold text-theme-primary mb-4">Casos por Tipo</h3>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <RePieChart>
                      <Pie
                        data={distribucionCasos}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {distribucionCasos.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'rgba(30, 41, 59, 0.9)',
                          border: '1px solid rgba(148, 163, 184, 0.2)',
                          borderRadius: '8px',
                        }}
                      />
                    </RePieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Productividad */}
            <div className="bg-theme-card border border-theme rounded-xl p-6">
              <h3 className="text-lg font-semibold text-theme-primary mb-4">Métricas de Productividad</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-4 bg-theme-tertiary/50 rounded-xl">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-blue-500/10 rounded-lg">
                      <Briefcase className="w-5 h-5 text-blue-400" />
                    </div>
                    <span className="text-sm text-theme-secondary">Casos por Abogado</span>
                  </div>
                  <p className="text-2xl font-bold text-theme-primary">
                    {metrics.productivity.averageCasesPerLawyer.toFixed(1)}
                  </p>
                </div>

                <div className="p-4 bg-theme-tertiary/50 rounded-xl">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-amber-500/10 rounded-lg">
                      <Clock className="w-5 h-5 text-amber-400" />
                    </div>
                    <span className="text-sm text-theme-secondary">Horas por Caso</span>
                  </div>
                  <p className="text-2xl font-bold text-theme-primary">
                    {metrics.productivity.averageHoursPerCase.toFixed(1)}h
                  </p>
                </div>

                <div className="p-4 bg-theme-tertiary/50 rounded-xl">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-emerald-500/10 rounded-lg">
                      <Percent className="w-5 h-5 text-emerald-400" />
                    </div>
                    <span className="text-sm text-theme-secondary">Horas Facturables</span>
                  </div>
                  <p className="text-2xl font-bold text-theme-primary">
                    {formatPercent(metrics.productivity.billableHoursRatio * 100)}
                  </p>
                </div>
              </div>
            </div>

            {/* Eficiencia */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-theme-card border border-theme rounded-xl p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-3 bg-emerald-500/10 rounded-xl">
                    <Activity className="w-6 h-6 text-emerald-400" />
                  </div>
                  <div>
                    <p className="text-sm text-theme-secondary">Casos/Mes</p>
                    <p className="text-2xl font-bold text-theme-primary">
                      {metrics.efficiency.casesPerMonth.toFixed(1)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-theme-card border border-theme rounded-xl p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-3 bg-blue-500/10 rounded-xl">
                    <Clock3 className="w-6 h-6 text-blue-400" />
                  </div>
                  <div>
                    <p className="text-sm text-theme-secondary">Tiempo a Primera Vista</p>
                    <p className="text-2xl font-bold text-theme-primary">
                      {metrics.efficiency.avgTimeToFirstHearing.toFixed(0)} días
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-theme-card border border-theme rounded-xl p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-3 bg-purple-500/10 rounded-xl">
                    <Target className="w-6 h-6 text-purple-400" />
                  </div>
                  <div>
                    <p className="text-sm text-theme-secondary">Tasa de Éxito</p>
                    <p className="text-2xl font-bold text-theme-primary">
                      {formatPercent(metrics.efficiency.winRate * 100)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {vista === 'detalle' && reporteDetalle && (
          <div className="bg-theme-card border border-theme rounded-xl overflow-hidden">
            <div className="p-4 border-b border-theme">
              <h3 className="text-lg font-semibold text-theme-primary">
                Detalle de {tipoReporte.charAt(0).toUpperCase() + tipoReporte.slice(1)}
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-theme-tertiary">
                  <tr>
                    {reporteDetalle.data.length > 0 && Object.keys(reporteDetalle.data[0]).map((key) => (
                      <th key={key} className="text-left px-4 py-3 text-sm font-medium text-theme-secondary capitalize">
                        {key.replace(/_/g, ' ')}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-theme">
                  {reporteDetalle.data.map((row, index) => (
                    <tr key={index} className="hover:bg-theme-tertiary/30 transition-colors">
                      {Object.values(row).map((value, i) => (
                        <td key={i} className="px-4 py-3 text-theme-primary">
                          {String(value)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
