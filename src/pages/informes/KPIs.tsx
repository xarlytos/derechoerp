// M9 - Informes y BI: KPIs
// Dashboard de indicadores clave de rendimiento

import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { 
  TrendingUp, TrendingDown, Users, Briefcase, Clock,
  DollarSign, Target, BarChart3, PieChart, Download,
  Filter, Calendar, ArrowUpRight, ArrowDownRight, 
  Loader2, Award, Percent, Activity, ChevronDown,
  MoreHorizontal, RefreshCw
} from 'lucide-react';
import { useToast } from '@/components/ui/Toast';
import { AppLayout } from '@/components/layout/AppLayout';
import { useRole } from '@/hooks/useRole';
import { reportsService, LawyerKPIs, Benchmark } from '@/services/reportsService';

interface KPICardProps {
  title: string;
  value: string | number;
  change?: number;
  changeLabel?: string;
  icon: React.ReactNode;
  color: 'emerald' | 'blue' | 'amber' | 'red' | 'purple';
  loading?: boolean;
}

const KPICard = ({ title, value, change, changeLabel, icon, color, loading }: KPICardProps) => {
  const colorClasses = {
    emerald: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    blue: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    amber: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    red: 'bg-red-500/10 text-red-400 border-red-500/20',
    purple: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
  };

  if (loading) {
    return (
      <div className="bg-theme-card border border-theme rounded-xl p-6 animate-pulse">
        <div className="h-8 bg-theme-tertiary rounded mb-4" />
        <div className="h-12 bg-theme-tertiary rounded" />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-theme-card border border-theme rounded-xl p-6 hover:border-accent/30 transition-colors"
    >
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="text-sm text-theme-secondary">{title}</p>
          <h3 className="text-3xl font-bold text-theme-primary mt-1">{value}</h3>
        </div>
        <div className={`p-3 rounded-xl ${colorClasses[color]}`}>
          {icon}
        </div>
      </div>
      {change !== undefined && (
        <div className="flex items-center gap-2 text-sm">
          <span className={change >= 0 ? 'text-emerald-400' : 'text-red-400'}>
            {change >= 0 ? <ArrowUpRight className="w-4 h-4 inline" /> : <ArrowDownRight className="w-4 h-4 inline" />}
            {Math.abs(change)}%
          </span>
          <span className="text-theme-muted">{changeLabel}</span>
        </div>
      )}
    </motion.div>
  );
};

export default function KPIs() {
  const { role, roleConfig } = useRole();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [periodo, setPeriodo] = useState('month');
  const [vista, setVista] = useState<'general' | 'abogados' | 'benchmarks'>('general');
  const [abogadoSeleccionado, setAbogadoSeleccionado] = useState<string>('');
  
  // Datos de la API
  const [kpisGlobales, setKpisGlobales] = useState({
    facturacionTotal: 0,
    casosActivos: 0,
    casosCerrados: 0,
    tasaExito: 0,
    horasFacturables: 0,
    clientesNuevos: 0,
  });
  const [lawyersKPIs, setLawyersKPIs] = useState<LawyerKPIs[]>([]);
  const [benchmarks, setBenchmarks] = useState<Benchmark[]>([]);
  const [topLawyers, setTopLawyers] = useState<Array<{ id: string; name: string; billed: number }>>([]);

  // Cargar datos
  const cargarDatos = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const now = new Date();
      const dateRange = {
        start: periodo === 'month' 
          ? new Date(now.getFullYear(), now.getMonth(), 1)
          : periodo === 'quarter'
          ? new Date(now.getFullYear(), Math.floor(now.getMonth() / 3) * 3, 1)
          : new Date(now.getFullYear(), 0, 1),
        end: now,
      };

      const [dashboardData, lawyersData] = await Promise.all([
        reportsService.getDashboardSummary(),
        reportsService.getAllLawyersPerformance(dateRange),
      ]);

      setKpisGlobales({
        facturacionTotal: dashboardData.financial.revenue.current,
        casosActivos: dashboardData.operational.cases.active,
        casosCerrados: dashboardData.operational.cases.closed,
        tasaExito: dashboardData.operational.efficiency.winRate * 100,
        horasFacturables: dashboardData.operational.productivity.billableHoursRatio * 100,
        clientesNuevos: dashboardData.operational.clients.new,
      });

      setLawyersKPIs(lawyersData);
      setTopLawyers(dashboardData.topLawyers);

      // Cargar benchmarks del primer abogado si no hay seleccionado
      if (lawyersData.length > 0 && !abogadoSeleccionado) {
        setAbogadoSeleccionado(lawyersData[0].lawyerId);
        const bmarks = await reportsService.getLawyerBenchmarks(lawyersData[0].lawyerId);
        setBenchmarks(bmarks);
      }
    } catch (error) {
      console.error('Error cargando KPIs:', error);
      showToast({
        type: 'error',
        title: 'Error',
        message: 'No se pudieron cargar los KPIs',
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, [periodo]);

  const handleAbogadoChange = async (lawyerId: string) => {
    setAbogadoSeleccionado(lawyerId);
    try {
      const bmarks = await reportsService.getLawyerBenchmarks(lawyerId);
      setBenchmarks(bmarks);
    } catch (error) {
      showToast({
        type: 'error',
        title: 'Error',
        message: 'No se pudieron cargar los benchmarks',
      });
    }
  };

  const handleExportar = async (formato: 'pdf' | 'excel') => {
    try {
      const blob = await reportsService.exportReport('kpis', formato, { period: periodo });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `KPIs_${periodo}.${formato}`;
      a.click();
      window.URL.revokeObjectURL(url);
      
      showToast({
        type: 'success',
        title: 'Éxito',
        message: `KPIs exportados en formato ${formato.toUpperCase()}`,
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

  return (
    <AppLayout title="KPIs y Métricas" subtitle="Indicadores clave de rendimiento">
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-theme-primary">KPIs del Bufete</h1>
            <p className="text-theme-secondary mt-1">
              Métricas de rendimiento y objetivos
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

            {/* Selector de vista */}
            <div className="flex bg-theme-tertiary rounded-xl p-1">
              {[
                { key: 'general', label: 'General' },
                { key: 'abogados', label: 'Por Abogado' },
                { key: 'benchmarks', label: 'Benchmarks' },
              ].map((v) => (
                <button
                  key={v.key}
                  onClick={() => setVista(v.key as any)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    vista === v.key
                      ? 'bg-accent text-white'
                      : 'text-theme-secondary hover:text-theme-primary'
                  }`}
                >
                  {v.label}
                </button>
              ))}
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
            <div className="relative group">
              <button className="flex items-center gap-2 px-4 py-2 bg-accent text-white font-medium rounded-xl hover:bg-accent-hover transition-colors">
                <Download className="w-4 h-4" />
                Exportar
              </button>
              <div className="absolute right-0 top-full mt-2 w-40 bg-theme-card border border-theme rounded-xl shadow-lg opacity-0 group-hover:opacity-100 invisible group-hover:visible transition-all z-10">
                <button
                  onClick={() => handleExportar('pdf')}
                  className="w-full px-4 py-2 text-left text-theme-primary hover:bg-theme-tertiary first:rounded-t-xl"
                >
                  Exportar PDF
                </button>
                <button
                  onClick={() => handleExportar('excel')}
                  className="w-full px-4 py-2 text-left text-theme-primary hover:bg-theme-tertiary last:rounded-b-xl"
                >
                  Exportar Excel
                </button>
              </div>
            </div>
          </div>
        </div>

        {vista === 'general' && (
          <>
            {/* KPIs Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <KPICard
                title="Facturación Total"
                value={formatCurrency(kpisGlobales.facturacionTotal)}
                change={12.5}
                changeLabel="vs período anterior"
                icon={<DollarSign className="w-6 h-6" />}
                color="emerald"
                loading={loading}
              />
              <KPICard
                title="Casos Activos"
                value={kpisGlobales.casosActivos}
                change={8.3}
                changeLabel="vs período anterior"
                icon={<Briefcase className="w-6 h-6" />}
                color="blue"
                loading={loading}
              />
              <KPICard
                title="Casos Cerrados"
                value={kpisGlobales.casosCerrados}
                change={15.2}
                changeLabel="vs período anterior"
                icon={<Target className="w-6 h-6" />}
                color="purple"
                loading={loading}
              />
              <KPICard
                title="Tasa de Éxito"
                value={`${kpisGlobales.tasaExito.toFixed(1)}%`}
                change={3.2}
                changeLabel="vs período anterior"
                icon={<Award className="w-6 h-6" />}
                color="amber"
                loading={loading}
              />
              <KPICard
                title="Horas Facturables"
                value={`${kpisGlobales.horasFacturables.toFixed(1)}%`}
                change={-2.1}
                changeLabel="vs período anterior"
                icon={<Clock className="w-6 h-6" />}
                color="blue"
                loading={loading}
              />
              <KPICard
                title="Clientes Nuevos"
                value={kpisGlobales.clientesNuevos}
                change={25.0}
                changeLabel="vs período anterior"
                icon={<Users className="w-6 h-6" />}
                color="emerald"
                loading={loading}
              />
            </div>

            {/* Top Abogados */}
            <div className="bg-theme-card border border-theme rounded-xl p-6">
              <h3 className="text-lg font-semibold text-theme-primary mb-4">Top Abogados por Facturación</h3>
              <div className="space-y-4">
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="h-16 bg-theme-tertiary rounded-lg animate-pulse" />
                  ))
                ) : (
                  topLawyers.map((lawyer, index) => (
                    <motion.div
                      key={lawyer.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="flex items-center justify-between p-4 bg-theme-tertiary/50 rounded-xl"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-8 h-8 bg-accent/20 rounded-lg flex items-center justify-center text-accent font-bold">
                          {index + 1}
                        </div>
                        <div>
                          <p className="font-medium text-theme-primary">{lawyer.name}</p>
                          <p className="text-sm text-theme-secondary">{lawyer.cases} casos</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-emerald-400">{formatCurrency(lawyer.billed)}</p>
                        <div className="flex items-center gap-1 text-sm">
                          <Activity className="w-3 h-3" />
                          <span className="text-theme-secondary">{lawyer.rating}/5</span>
                        </div>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            </div>
          </>
        )}

        {vista === 'abogados' && (
          <div className="bg-theme-card border border-theme rounded-xl overflow-hidden">
            <div className="p-4 border-b border-theme">
              <h3 className="text-lg font-semibold text-theme-primary">Rendimiento por Abogado</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-theme-tertiary">
                  <tr>
                    <th className="text-left px-4 py-3 text-sm font-medium text-theme-secondary">Abogado</th>
                    <th className="text-right px-4 py-3 text-sm font-medium text-theme-secondary">Facturado</th>
                    <th className="text-right px-4 py-3 text-sm font-medium text-theme-secondary">Cobrado</th>
                    <th className="text-right px-4 py-3 text-sm font-medium text-theme-secondary">Horas</th>
                    <th className="text-right px-4 py-3 text-sm font-medium text-theme-secondary">Tasa Cobro</th>
                    <th className="text-right px-4 py-3 text-sm font-medium text-theme-secondary">Rentabilidad</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-theme">
                  {loading ? (
                    Array.from({ length: 3 }).map((_, i) => (
                      <tr key={i}>
                        <td colSpan={6} className="px-4 py-4">
                          <div className="h-8 bg-theme-tertiary rounded animate-pulse" />
                        </td>
                      </tr>
                    ))
                  ) : (
                    lawyersKPIs.map((lawyer) => (
                      <tr key={lawyer.lawyerId} className="hover:bg-theme-tertiary/30 transition-colors">
                        <td className="px-4 py-4">
                          <p className="font-medium text-theme-primary">{lawyer.lawyerName}</p>
                        </td>
                        <td className="px-4 py-4 text-right text-theme-primary">
                          {formatCurrency(lawyer.totalBilled)}
                        </td>
                        <td className="px-4 py-4 text-right text-theme-primary">
                          {formatCurrency(lawyer.totalCollected)}
                        </td>
                        <td className="px-4 py-4 text-right text-theme-primary">
                          {lawyer.totalHoursWorked}h
                        </td>
                        <td className="px-4 py-4 text-right">
                          <span className={`${lawyer.collectionRate >= 85 ? 'text-emerald-400' : 'text-amber-400'}`}>
                            {lawyer.collectionRate.toFixed(1)}%
                          </span>
                        </td>
                        <td className="px-4 py-4 text-right">
                          <span className={`${
                            lawyer.profitabilityIndex >= 0.7 ? 'text-emerald-400' : 
                            lawyer.profitabilityIndex >= 0.5 ? 'text-amber-400' : 'text-red-400'
                          }`}>
                            {(lawyer.profitabilityIndex * 100).toFixed(1)}%
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {vista === 'benchmarks' && (
          <>
            {/* Selector de abogado */}
            <div className="flex items-center gap-4 bg-theme-card border border-theme rounded-xl p-4">
              <label className="text-sm font-medium text-theme-primary">Abogado:</label>
              <select
                value={abogadoSeleccionado}
                onChange={(e) => handleAbogadoChange(e.target.value)}
                className="flex-1 px-4 py-2 bg-theme-tertiary border border-theme rounded-xl text-theme-primary"
              >
                {lawyersKPIs.map((lawyer) => (
                  <option key={lawyer.lawyerId} value={lawyer.lawyerId}>
                    {lawyer.lawyerName}
                  </option>
                ))}
              </select>
            </div>

            {/* Benchmarks */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {benchmarks.map((benchmark) => (
                <motion.div
                  key={benchmark.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-theme-card border border-theme rounded-xl p-6"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <p className="text-sm text-theme-secondary">{benchmark.name}</p>
                      <h4 className="text-2xl font-bold text-theme-primary mt-1">
                        {benchmark.unit === 'currency' 
                          ? formatCurrency(benchmark.actual)
                          : benchmark.unit === 'percentage'
                          ? `${benchmark.actual.toFixed(1)}%`
                          : `${benchmark.actual}h`
                        }
                      </h4>
                    </div>
                    <div className={`p-2 rounded-lg ${
                      benchmark.status === 'above' ? 'bg-emerald-500/10 text-emerald-400' :
                      benchmark.status === 'on_track' ? 'bg-blue-500/10 text-blue-400' :
                      'bg-amber-500/10 text-amber-400'
                    }`}>
                      {benchmark.status === 'above' ? <TrendingUp className="w-5 h-5" /> :
                       benchmark.status === 'on_track' ? <Target className="w-5 h-5" /> :
                       <TrendingDown className="w-5 h-5" />}
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-theme-muted">Objetivo</span>
                      <span className="text-theme-primary">
                        {benchmark.unit === 'currency' 
                          ? formatCurrency(benchmark.target)
                          : benchmark.unit === 'percentage'
                          ? `${benchmark.target.toFixed(1)}%`
                          : `${benchmark.target}h`
                        }
                      </span>
                    </div>
                    <div className="h-2 bg-theme-tertiary rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          benchmark.status === 'above' ? 'bg-emerald-500' :
                          benchmark.status === 'on_track' ? 'bg-blue-500' :
                          'bg-amber-500'
                        }`}
                        style={{ width: `${Math.min((benchmark.actual / benchmark.target) * 100, 100)}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className={`${
                        benchmark.status === 'above' ? 'text-emerald-400' :
                        benchmark.status === 'on_track' ? 'text-blue-400' :
                        'text-amber-400'
                      }`}>
                        {benchmark.status === 'above' ? 'Superando objetivo' :
                         benchmark.status === 'on_track' ? 'En línea' :
                         'Por debajo del objetivo'}
                      </span>
                      <span className="text-theme-muted">
                        {((benchmark.actual / benchmark.target) * 100).toFixed(1)}%
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </>
        )}
      </div>
    </AppLayout>
  );
}
