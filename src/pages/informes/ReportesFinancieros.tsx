// M9 - Informes y BI: Reportes Financieros
// Análisis financiero detallado

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  TrendingUp, TrendingDown, DollarSign, PieChart, BarChart3,
  Download, Filter, Calendar, ArrowUpRight, ArrowDownRight,
  Loader2, FileText, Wallet, CreditCard, Receipt,
  ChevronDown, RefreshCw, Printer
} from 'lucide-react';
import { useToast } from '@/components/ui/Toast';
import { AppLayout } from '@/components/layout/AppLayout';
import { useRole } from '@/hooks/useRole';
import { reportsService, FinancialKPIs } from '@/services/reportsService';
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart as RePieChart, Pie, Cell
} from 'recharts';

const COLORS = ['#10B981', '#3B82F6', '#F59E0B', '#EF4444', '#8B5CF6'];

export default function ReportesFinancieros() {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [periodo, setPeriodo] = useState('2024');
  const [tipoReporte, setTipoReporte] = useState<'ingresos' | 'gastos' | 'balance' | 'flujo'>('ingresos');
  const [vista, setVista] = useState<'dashboard' | 'detalle'>('dashboard');
  
  // Datos de la API
  const [kpis, setKpis] = useState<FinancialKPIs | null>(null);
  const [reporteDetalle, setReporteDetalle] = useState<{
    data: Array<Record<string, number | string>>;
    summary: Record<string, number>;
  } | null>(null);

  // Datos mock para gráficos (en producción vendrían de la API)
  const [chartData] = useState([
    { name: 'Ene', ingresos: 45000, gastos: 32000 },
    { name: 'Feb', ingresos: 52000, gastos: 35000 },
    { name: 'Mar', ingresos: 48000, gastos: 31000 },
    { name: 'Abr', ingresos: 61000, gastos: 38000 },
    { name: 'May', ingresos: 55000, gastos: 34000 },
    { name: 'Jun', ingresos: 67000, gastos: 41000 },
  ]);

  const [distribucionData] = useState([
    { name: 'Honorarios', value: 65, color: '#10B981' },
    { name: 'Servicios', value: 20, color: '#3B82F6' },
    { name: 'Productos', value: 10, color: '#F59E0B' },
    { name: 'Otros', value: 5, color: '#8B5CF6' },
  ]);

  // Cargar datos
  const cargarDatos = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const [kpisData, detalleData] = await Promise.all([
        reportsService.getFinancialKPIs(periodo),
        reportsService.getFinancialReport({
          fechaDesde: `${periodo}-01-01`,
          fechaHasta: `${periodo}-12-31`,
          tipo: tipoReporte,
        }),
      ]);

      setKpis(kpisData);
      setReporteDetalle(detalleData);
    } catch (error) {
      console.error('Error cargando reportes financieros:', error);
      showToast({
        type: 'error',
        title: 'Error',
        message: 'No se pudieron cargar los reportes financieros',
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
      const blob = await reportsService.exportReport('financial', formato, { 
        period: periodo,
        type: tipoReporte,
      });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Reporte_Financiero_${tipoReporte}_${periodo}.${formato}`;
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

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR',
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatPercent = (value: number) => {
    return `${value >= 0 ? '+' : ''}${value.toFixed(1)}%`;
  };

  return (
    <AppLayout title="Reportes Financieros" subtitle="Análisis financiero detallado">
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-theme-primary">Reportes Financieros</h1>
            <p className="text-theme-secondary mt-1">
              Análisis de ingresos, gastos y flujo de caja
            </p>
          </div>
          
          <div className="flex flex-wrap items-center gap-3">
            {/* Selector de período */}
            <select
              value={periodo}
              onChange={(e) => setPeriodo(e.target.value)}
              className="px-4 py-2 bg-theme-tertiary border border-theme rounded-xl text-theme-primary"
            >
              <option value="2024">2024</option>
              <option value="2023">2023</option>
              <option value="2025">2025</option>
            </select>

            {/* Selector de tipo */}
            <select
              value={tipoReporte}
              onChange={(e) => setTipoReporte(e.target.value as any)}
              className="px-4 py-2 bg-theme-tertiary border border-theme rounded-xl text-theme-primary"
            >
              <option value="ingresos">Ingresos</option>
              <option value="gastos">Gastos</option>
              <option value="balance">Balance</option>
              <option value="flujo">Flujo de Caja</option>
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

        {vista === 'dashboard' && (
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
                    <p className="text-sm text-theme-secondary">Ingresos Totales</p>
                    <h3 className="text-2xl font-bold text-theme-primary mt-1">
                      {loading ? '-' : formatCurrency(kpis?.revenue.current || 0)}
                    </h3>
                    {kpis && (
                      <div className="flex items-center gap-1 mt-2 text-sm">
                        <span className={kpis.revenue.change >= 0 ? 'text-emerald-400' : 'text-red-400'}>
                          {kpis.revenue.change >= 0 ? <ArrowUpRight className="w-4 h-4 inline" /> : <ArrowDownRight className="w-4 h-4 inline" />}
                          {formatPercent(kpis.revenue.change)}
                        </span>
                        <span className="text-theme-muted">vs año anterior</span>
                      </div>
                    )}
                  </div>
                  <div className="p-3 bg-emerald-500/10 rounded-xl">
                    <DollarSign className="w-6 h-6 text-emerald-400" />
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
                    <p className="text-sm text-theme-secondary">Gastos Totales</p>
                    <h3 className="text-2xl font-bold text-theme-primary mt-1">
                      {loading ? '-' : formatCurrency(kpis?.expenses.current || 0)}
                    </h3>
                    {kpis && (
                      <div className="flex items-center gap-1 mt-2 text-sm">
                        <span className={kpis.expenses.change <= 0 ? 'text-emerald-400' : 'text-red-400'}>
                          {kpis.expenses.change >= 0 ? <ArrowUpRight className="w-4 h-4 inline" /> : <ArrowDownRight className="w-4 h-4 inline" />}
                          {formatPercent(kpis.expenses.change)}
                        </span>
                        <span className="text-theme-muted">vs año anterior</span>
                      </div>
                    )}
                  </div>
                  <div className="p-3 bg-red-500/10 rounded-xl">
                    <Wallet className="w-6 h-6 text-red-400" />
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
                    <p className="text-sm text-theme-secondary">Beneficio Neto</p>
                    <h3 className="text-2xl font-bold text-theme-primary mt-1">
                      {loading ? '-' : formatCurrency(kpis?.profit.current || 0)}
                    </h3>
                    {kpis && (
                      <div className="flex items-center gap-1 mt-2 text-sm">
                        <span className={kpis.profit.change >= 0 ? 'text-emerald-400' : 'text-red-400'}>
                          {kpis.profit.change >= 0 ? <ArrowUpRight className="w-4 h-4 inline" /> : <ArrowDownRight className="w-4 h-4 inline" />}
                          {formatPercent(kpis.profit.change)}
                        </span>
                        <span className="text-theme-muted">vs año anterior</span>
                      </div>
                    )}
                  </div>
                  <div className="p-3 bg-blue-500/10 rounded-xl">
                    <BarChart3 className="w-6 h-6 text-blue-400" />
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
                    <p className="text-sm text-theme-secondary">Tasa de Cobro</p>
                    <h3 className="text-2xl font-bold text-theme-primary mt-1">
                      {loading ? '-' : `${kpis?.collection.rate.toFixed(1) || 0}%`}
                    </h3>
                    {kpis && (
                      <div className="mt-2 text-sm text-theme-muted">
                        {formatCurrency(kpis.collection.totalPending)} pendiente
                      </div>
                    )}
                  </div>
                  <div className="p-3 bg-amber-500/10 rounded-xl">
                    <Receipt className="w-6 h-6 text-amber-400" />
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Gráficos */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Gráfico de líneas - Ingresos vs Gastos */}
              <div className="bg-theme-card border border-theme rounded-xl p-6">
                <h3 className="text-lg font-semibold text-theme-primary mb-4">Evolución Financiera</h3>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.1)" />
                      <XAxis 
                        dataKey="name" 
                        stroke="#64748b"
                        tick={{ fill: '#64748b' }}
                      />
                      <YAxis 
                        stroke="#64748b"
                        tick={{ fill: '#64748b' }}
                        tickFormatter={(value) => `€${value / 1000}k`}
                      />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'rgba(30, 41, 59, 0.9)',
                          border: '1px solid rgba(148, 163, 184, 0.2)',
                          borderRadius: '8px',
                        }}
                        formatter={(value: number) => formatCurrency(value)}
                      />
                      <Legend />
                      <Area
                        type="monotone"
                        dataKey="ingresos"
                        name="Ingresos"
                        stroke="#10B981"
                        fill="#10B981"
                        fillOpacity={0.2}
                      />
                      <Area
                        type="monotone"
                        dataKey="gastos"
                        name="Gastos"
                        stroke="#EF4444"
                        fill="#EF4444"
                        fillOpacity={0.2}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Gráfico de pastel - Distribución */}
              <div className="bg-theme-card border border-theme rounded-xl p-6">
                <h3 className="text-lg font-semibold text-theme-primary mb-4">Distribución de Ingresos</h3>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <RePieChart>
                      <Pie
                        data={distribucionData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {distribucionData.map((entry, index) => (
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

            {/* Flujo de Caja */}
            {kpis && (
              <div className="bg-theme-card border border-theme rounded-xl p-6">
                <h3 className="text-lg font-semibold text-theme-primary mb-4">Flujo de Caja</h3>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="p-4 bg-theme-tertiary/50 rounded-xl">
                    <p className="text-sm text-theme-secondary mb-1">Operaciones</p>
                    <p className={`text-xl font-bold ${kpis.cashFlow.operating >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                      {formatCurrency(kpis.cashFlow.operating)}
                    </p>
                  </div>
                  <div className="p-4 bg-theme-tertiary/50 rounded-xl">
                    <p className="text-sm text-theme-secondary mb-1">Inversiones</p>
                    <p className={`text-xl font-bold ${kpis.cashFlow.investing >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                      {formatCurrency(kpis.cashFlow.investing)}
                    </p>
                  </div>
                  <div className="p-4 bg-theme-tertiary/50 rounded-xl">
                    <p className="text-sm text-theme-secondary mb-1">Financiamiento</p>
                    <p className={`text-xl font-bold ${kpis.cashFlow.financing >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                      {formatCurrency(kpis.cashFlow.financing)}
                    </p>
                  </div>
                  <div className="p-4 bg-accent/10 rounded-xl border border-accent/20">
                    <p className="text-sm text-theme-secondary mb-1">Flujo Neto</p>
                    <p className={`text-xl font-bold ${kpis.cashFlow.net >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                      {formatCurrency(kpis.cashFlow.net)}
                    </p>
                  </div>
                </div>
              </div>
            )}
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
                          {typeof value === 'number' ? formatCurrency(value) 
                            : String(value)}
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
