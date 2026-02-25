// M9 - Informes y BI: Dashboard de Informes
// Página principal del módulo de informes

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  BarChart3, PieChart, TrendingUp, Brain, FileText,
  ArrowRight, Calendar, Download, Activity, Target,
  DollarSign, Users, Briefcase, Clock, ChevronRight,
  Sparkles, AlertCircle, CheckCircle, Loader2
} from 'lucide-react';
import { useToast } from '@/components/ui/Toast';
import { AppLayout } from '@/components/layout/AppLayout';
import { useRole } from '@/hooks/useRole';
import { reportsService, ReportsDashboard } from '@/services/reportsService';
import { Link } from 'react-router-dom';

interface InformeCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  path: string;
  color: string;
  badge?: string;
}

const InformeCard = ({ title, description, icon, path, color, badge }: InformeCardProps) => (
  <Link to={path}>
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
      className="group bg-theme-card border border-theme rounded-xl p-6 hover:border-accent/30 transition-all cursor-pointer"
    >
      <div className="flex items-start justify-between mb-4">
        <div className={`p-3 rounded-xl ${color}`}>
          {icon}
        </div>
        <div className="flex items-center gap-2">
          {badge && (
            <span className="px-2 py-1 text-xs bg-accent/10 text-accent rounded-full">
              {badge}
            </span>
          )}
          <ArrowRight className="w-5 h-5 text-theme-muted group-hover:text-accent transition-colors" />
        </div>
      </div>
      
      <h3 className="text-lg font-semibold text-theme-primary group-hover:text-accent transition-colors">
        {title}
      </h3>
      
      <p className="text-sm text-theme-secondary mt-2">{description}</p>
    </motion.div>
  </Link>
);

export default function Informes() {
  const { role } = useRole();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [dashboard, setDashboard] = useState<ReportsDashboard | null>(null);

  // Cargar datos del dashboard
  useEffect(() => {
    const cargarDashboard = async () => {
      try {
        const data = await reportsService.getDashboardSummary();
        setDashboard(data);
      } catch (error) {
        console.error('Error cargando dashboard:', error);
        showToast({
          type: 'error',
          title: 'Error',
          message: 'No se pudo cargar el dashboard de informes',
        });
      } finally {
        setLoading(false);
      }
    };

    cargarDashboard();
  }, []);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR',
      maximumFractionDigits: 0,
    }).format(value);
  };

  const informesDisponibles = [
    {
      title: 'KPIs y Métricas',
      description: 'Indicadores clave de rendimiento del bufete',
      icon: <Target className="w-6 h-6 text-white" />,
      path: '/informes/kpis',
      color: 'bg-emerald-500',
      badge: 'Actualizado',
    },
    {
      title: 'Reportes Financieros',
      description: 'Análisis de ingresos, gastos y rentabilidad',
      icon: <DollarSign className="w-6 h-6 text-white" />,
      path: '/informes/financieros',
      color: 'bg-blue-500',
    },
    {
      title: 'Reportes Operativos',
      description: 'Métricas de casos, clientes y productividad',
      icon: <Briefcase className="w-6 h-6 text-white" />,
      path: '/informes/operativos',
      color: 'bg-amber-500',
    },
    {
      title: 'Análisis Predictivo',
      description: 'Predicciones con IA sobre casos y tendencias',
      icon: <Brain className="w-6 h-6 text-white" />,
      path: '/informes/predictivo',
      color: 'bg-purple-500',
      badge: 'IA',
    },
  ];

  return (
    <AppLayout title="Informes y BI" subtitle="Business Intelligence del bufete">
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-theme-primary">Centro de Informes</h1>
            <p className="text-theme-secondary mt-1">
              Accede a todos los reportes y análisis del bufete
            </p>
          </div>
          
          <div className="flex items-center gap-3">
            <span className="text-sm text-theme-secondary">
              Última actualización: {new Date().toLocaleDateString('es-ES')}
            </span>
          </div>
        </div>

        {/* KPIs Resumen */}
        {dashboard && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-theme-card border border-theme rounded-xl p-6"
            >
              <div className="flex items-center gap-3">
                <div className="p-3 bg-emerald-500/10 rounded-xl">
                  <DollarSign className="w-6 h-6 text-emerald-400" />
                </div>
                <div>
                  <p className="text-sm text-theme-secondary">Ingresos del Período</p>
                  <p className="text-2xl font-bold text-theme-primary">
                    {formatCurrency(dashboard.financial.revenue.current)}
                  </p>
                  <p className={`text-sm ${dashboard.financial.revenue.change >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                    {dashboard.financial.revenue.change >= 0 ? '+' : ''}{dashboard.financial.revenue.change.toFixed(1)}%
                  </p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-theme-card border border-theme rounded-xl p-6"
            >
              <div className="flex items-center gap-3">
                <div className="p-3 bg-blue-500/10 rounded-xl">
                  <Briefcase className="w-6 h-6 text-blue-400" />
                </div>
                <div>
                  <p className="text-sm text-theme-secondary">Casos Activos</p>
                  <p className="text-2xl font-bold text-theme-primary">
                    {dashboard.operational.cases.active}
                  </p>
                  <p className="text-sm text-theme-muted">
                    {dashboard.operational.cases.closed} cerrados
                  </p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-theme-card border border-theme rounded-xl p-6"
            >
              <div className="flex items-center gap-3">
                <div className="p-3 bg-purple-500/10 rounded-xl">
                  <Users className="w-6 h-6 text-purple-400" />
                </div>
                <div>
                  <p className="text-sm text-theme-secondary">Clientes Nuevos</p>
                  <p className="text-2xl font-bold text-theme-primary">
                    {dashboard.operational.clients.new}
                  </p>
                  <p className="text-sm text-theme-muted">
                    {dashboard.operational.clients.total} totales
                  </p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-theme-card border border-theme rounded-xl p-6"
            >
              <div className="flex items-center gap-3">
                <div className="p-3 bg-amber-500/10 rounded-xl">
                  <Activity className="w-6 h-6 text-amber-400" />
                </div>
                <div>
                  <p className="text-sm text-theme-secondary">Tasa de Cobro</p>
                  <p className="text-2xl font-bold text-theme-primary">
                    {dashboard.financial.collection.rate.toFixed(1)}%
                  </p>
                  <p className="text-sm text-amber-400">
                    {formatCurrency(dashboard.financial.collection.overdue)} pendiente
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        )}

        {/* Informes Disponibles */}
        <div>
          <h2 className="text-xl font-bold text-theme-primary mb-4">Informes Disponibles</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {informesDisponibles.map((informe, index) => (
              <InformeCard key={informe.path} {...informe} />
            ))}
          </div>
        </div>

        {/* Alertas */}
        {dashboard && dashboard.alerts.length > 0 && (
          <div className="bg-theme-card border border-theme rounded-xl p-6">
            <h2 className="text-xl font-bold text-theme-primary mb-4 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-amber-400" />
              Alertas y Notificaciones
            </h2>
            
            <div className="space-y-3">
              {dashboard.alerts.map((alert) => (
                <div
                  key={alert.id}
                  className={`flex items-start gap-3 p-4 rounded-xl ${
                    alert.type === 'danger' 
                      ? 'bg-red-500/5 border border-red-500/20' 
                      : alert.type === 'warning'
                      ? 'bg-amber-500/5 border border-amber-500/20'
                      : 'bg-blue-500/5 border border-blue-500/20'
                  }`}
                >
                  <div className={`p-2 rounded-lg ${
                    alert.type === 'danger' 
                      ? 'bg-red-500/10' 
                      : alert.type === 'warning'
                      ? 'bg-amber-500/10'
                      : 'bg-blue-500/10'
                  }`}>
                    {alert.type === 'danger' ? (
                      <AlertCircle className="w-5 h-5 text-red-400" />
                    ) : alert.type === 'warning' ? (
                      <AlertCircle className="w-5 h-5 text-amber-400" />
                    ) : (
                      <Info className="w-5 h-5 text-blue-400" />
                    )}
                  </div>
                  
                  <div className="flex-1">
                    <p className="text-theme-primary">{alert.message}</p>
                    <p className="text-sm text-theme-secondary mt-1">
                      {alert.metric}: <span className={alert.value > alert.threshold ? 'text-red-400' : 'text-emerald-400'}>
                        {alert.value}
                      </span> (umbral: {alert.threshold})
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Top Abogados */}
        {dashboard && dashboard.topLawyers.length > 0 && (
          <div className="bg-theme-card border border-theme rounded-xl p-6">
            <h2 className="text-xl font-bold text-theme-primary mb-4">Top Abogados</h2>
            
            <div className="space-y-4">
              {dashboard.topLawyers.slice(0, 5).map((lawyer, index) => (
                <div
                  key={lawyer.id}
                  className="flex items-center justify-between p-4 bg-theme-tertiary/50 rounded-xl"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center font-bold text-accent">
                      {index + 1}
                    </div>
                    
                    <div>
                      <p className="font-medium text-theme-primary">{lawyer.name}</p>
                      <p className="text-sm text-theme-secondary">{lawyer.cases} casos</p>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <p className="font-semibold text-emerald-400">{formatCurrency(lawyer.billed)}</p>
                    <div className="flex items-center gap-1 justify-end">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <svg
                          key={i}
                          className={`w-4 h-4 ${
                            i < Math.round(lawyer.rating) ? 'text-amber-400' : 'text-theme-tertiary'
                          }`}
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            <Link 
              to="/informes/kpis"
              className="flex items-center justify-center gap-2 mt-4 text-accent hover:underline"
            >
              Ver todos los abogados
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        )}

        {/* Resumen */}
        <div className="bg-theme-card border border-theme rounded-xl p-6">
          <h2 className="text-xl font-bold text-theme-primary mb-4">Resumen de Informes</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <p className="text-4xl font-bold text-theme-primary">
                {dashboard?.summary.totalReports || 0}
              </p>
              <p className="text-sm text-theme-secondary mt-1">Reportes Generados</p>
            </div>
            
            <div className="text-center">
              <p className="text-4xl font-bold text-theme-primary">
                {dashboard?.summary.totalKPIs || 0}
              </p>
              <p className="text-sm text-theme-secondary mt-1">KPIs Monitoreados</p>
            </div>
            
            <div className="text-center">
              <p className="text-4xl font-bold text-theme-primary">
                {new Date().toLocaleDateString('es-ES')}
              </p>
              <p className="text-sm text-theme-secondary mt-1">Última Actualización</p>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
