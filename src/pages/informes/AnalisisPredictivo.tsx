// M9 - Informes y BI: Análisis Predictivo
// Predicciones y análisis de tendencias

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Brain, TrendingUp, AlertTriangle, Target, Clock,
  DollarSign, FileText, BarChart3, Download, Sparkles,
  ChevronDown, RefreshCw, Loader2, CheckCircle, XCircle,
  Info, AlertCircle, Filter, Search
} from 'lucide-react';
import { useToast } from '@/components/ui/Toast';
import { AppLayout } from '@/components/layout/AppLayout';
import { useRole } from '@/hooks/useRole';
import { reportsService, PredictiveAnalysis } from '@/services/reportsService';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar
} from 'recharts';

const COLORS = ['#10B981', '#3B82F6', '#F59E0B', '#EF4444', '#8B5CF6'];

export default function AnalisisPredictivo() {
  const { role } = useRole();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [casoId, setCasoId] = useState('EXP-2024-001');
  const [analisis, setAnalisis] = useState<PredictiveAnalysis | null>(null);
  const [tendencias, setTendencias] = useState<{
    trends: Array<{ category: string; period: string; value: number; change: number }>;
    forecast: Array<{ period: string; predicted: number; confidence: number }>;
  } | null>(null);

  // Datos mock para gráficos
  const [factoresRiesgo] = useState([
    { factor: 'Complejidad', valor: 85, maximo: 100 },
    { factor: 'Evidencia', valor: 70, maximo: 100 },
    { factor: 'Precedentes', valor: 90, maximo: 100 },
    { factor: 'Recursos', valor: 60, maximo: 100 },
    { factor: 'Tiempo', valor: 75, maximo: 100 },
  ]);

  const [tendenciasData] = useState([
    { mes: 'Ene', actual: 85, predicho: 82 },
    { mes: 'Feb', actual: 88, predicho: 85 },
    { mes: 'Mar', actual: 82, predicho: 84 },
    { mes: 'Abr', actual: 90, predicho: 88 },
    { mes: 'May', actual: 87, predicho: 89 },
    { mes: 'Jun', predicho: 91, confianza: 85 },
    { mes: 'Jul', predicho: 89, confianza: 80 },
  ]);

  // Cargar datos
  const cargarAnalisis = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const [analisisData, trendsData] = await Promise.all([
        reportsService.getPredictiveAnalysis(casoId),
        reportsService.getTrendsAnalysis(),
      ]);

      setAnalisis(analisisData);
      setTendencias(trendsData);
    } catch (error) {
      console.error('Error cargando análisis predictivo:', error);
      showToast({
        type: 'error',
        title: 'Error',
        message: 'No se pudo cargar el análisis predictivo',
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    cargarAnalisis();
  }, [casoId]);

  const handleExportar = async (formato: 'pdf' | 'excel') => {
    try {
      const blob = await reportsService.exportReport('predictive', formato, { 
        caseId: casoId,
      });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Analisis_Predictivo_${casoId}.${formato}`;
      a.click();
      window.URL.revokeObjectURL(url);
      
      showToast({
        type: 'success',
        title: 'Éxito',
        message: `Análisis exportado en formato ${formato.toUpperCase()}`,
      });
    } catch (error) {
      showToast({
        type: 'error',
        title: 'Error',
        message: 'No se pudo exportar el análisis',
      });
    }
  };

  const getProbabilidadColor = (prob: number) => {
    if (prob >= 70) return 'text-emerald-400';
    if (prob >= 50) return 'text-amber-400';
    return 'text-red-400';
  };

  const getProbabilidadBg = (prob: number) => {
    if (prob >= 70) return 'bg-emerald-500';
    if (prob >= 50) return 'bg-amber-500';
    return 'bg-red-500';
  };

  return (
    <AppLayout title="Análisis Predictivo" subtitle="Predicciones basadas en IA">
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-accent/10 rounded-xl">
              <Brain className="w-6 h-6 text-accent" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-theme-primary">Análisis Predictivo</h1>
              <p className="text-theme-secondary mt-1">
                Predicciones y análisis de tendencias con IA
              </p>
            </div>
          </div>
          
          <div className="flex flex-wrap items-center gap-3">
            {/* Buscador de caso */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-theme-muted" />
              <input
                type="text"
                value={casoId}
                onChange={(e) => setCasoId(e.target.value)}
                placeholder="Buscar expediente..."
                className="pl-10 pr-4 py-2 bg-theme-tertiary border border-theme rounded-xl text-theme-primary w-48"
                onKeyDown={(e) => e.key === 'Enter' && cargarAnalisis(true)}
              />
            </div>

            {/* Botón refrescar */}
            <button
              onClick={() => cargarAnalisis(true)}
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

        {analisis && (
          <>
            {/* Resumen del Caso */}
            <div className="bg-theme-card border border-theme rounded-xl p-6">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-theme-primary">{analisis.caseTitle}</h2>
                  <p className="text-theme-secondary mt-1">Expediente: {analisis.caseId}</p>
                </div>
                
                <div className="flex items-center gap-4">
                  <div className="text-center">
                    <p className="text-sm text-theme-secondary">Probabilidad de Éxito</p>
                    <p className={`text-4xl font-bold ${getProbabilidadColor(analisis.predictions.successProbability)}`}>
                      {analisis.predictions.successProbability}%
                    </p>
                  </div>
                  
                  <div className="h-16 w-px bg-theme" />
                  
                  <div className="text-center">
                    <p className="text-sm text-theme-secondary">Confianza</p>
                    <p className="text-4xl font-bold text-blue-400">
                      {analisis.similarCases.length > 0 ? '85%' : '75%'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Barra de progreso */}
              <div className="mt-6">
                <div className="h-4 bg-theme-tertiary rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-1000 ${getProbabilidadBg(analisis.predictions.successProbability)}`}
                    style={{ width: `${analisis.predictions.successProbability}%` }}
                  />
                </div>
                <div className="flex justify-between mt-2 text-sm">
                  <span className="text-theme-muted">Bajo</span>
                  <span className="text-theme-muted">Medio</span>
                  <span className="text-theme-muted">Alto</span>
                </div>
              </div>
            </div>

            {/* Predicciones */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-theme-card border border-theme rounded-xl p-6"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-blue-500/10 rounded-lg">
                    <Clock className="w-5 h-5 text-blue-400" />
                  </div>
                  <span className="text-sm text-theme-secondary">Duración Estimada</span>
                </div>
                
                <p className="text-2xl font-bold text-theme-primary">
                  {analisis.predictions.estimatedDuration} días
                </p>
                
                <p className="text-sm text-theme-muted mt-2">
                  Basado en casos similares
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-theme-card border border-theme rounded-xl p-6"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-emerald-500/10 rounded-lg">
                    <DollarSign className="w-5 h-5 text-emerald-400" />
                  </div>
                  <span className="text-sm text-theme-secondary">Costo Estimado</span>
                </div>
                
                <p className="text-2xl font-bold text-theme-primary">
                  {new Intl.NumberFormat('es-ES', {
                    style: 'currency',
                    currency: 'EUR',
                  }).format(analisis.predictions.estimatedCost)}
                </p>
                
                <p className="text-sm text-theme-muted mt-2">
                  ±15% margen de error
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-theme-card border border-theme rounded-xl p-6"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-purple-500/10 rounded-lg">
                    <Target className="w-5 h-5 text-purple-400" />
                  </div>
                  <span className="text-sm text-theme-secondary">Estrategia Recomendada</span>
                </div>
                
                <p className="text-lg font-medium text-theme-primary">
                  {analisis.predictions.recommendedStrategy}
                </p>
              </motion.div>
            </div>

            {/* Factores de Riesgo */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-theme-card border border-theme rounded-xl p-6">
                <h3 className="text-lg font-semibold text-theme-primary mb-4 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-amber-400" />
                  Factores de Riesgo
                </h3>
                
                <div className="space-y-4">
                  {analisis.predictions.riskFactors.map((factor, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="flex items-center gap-3 p-3 bg-red-500/5 border border-red-500/10 rounded-xl"
                    >
                      <XCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
                      <span className="text-theme-primary">{factor}</span>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Gráfico Radar */}
              <div className="bg-theme-card border border-theme rounded-xl p-6">
                <h3 className="text-lg font-semibold text-theme-primary mb-4">Análisis de Factores</h3>
                
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="80%" data={factoresRiesgo}>
                      <PolarGrid stroke="rgba(148, 163, 184, 0.2)" />
                      <PolarAngleAxis dataKey="factor" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                      <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} />
                      <Radar
                        name="Caso Actual"
                        dataKey="valor"
                        stroke="#3B82F6"
                        fill="#3B82F6"
                        fillOpacity={0.3}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'rgba(30, 41, 59, 0.9)',
                          border: '1px solid rgba(148, 163, 184, 0.2)',
                          borderRadius: '8px',
                        }}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Casos Similares */}
            <div className="bg-theme-card border border-theme rounded-xl p-6">
              <h3 className="text-lg font-semibold text-theme-primary mb-4">Casos Similares Analizados</h3>
              
              <div className="space-y-3">
                {analisis.similarCases.map((caso, index) => (
                  <motion.div
                    key={caso.caseId}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-center justify-between p-4 bg-theme-tertiary/50 rounded-xl"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-accent/10 rounded-lg flex items-center justify-center">
                        <FileText className="w-5 h-5 text-accent" />
                      </div>
                      
                      <div>
                        <p className="font-medium text-theme-primary">{caso.caseId}</p>
                        <p className="text-sm text-theme-secondary">
                          Resultado: <span className={caso.outcome === 'favorable' ? 'text-emerald-400' : 'text-red-400'}>
                            {caso.outcome === 'favorable' ? 'Favorable' : 'Desfavorable'}
                          </span>
                        </p>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <p className="text-sm text-theme-secondary">Duración: {caso.duration} días</p>
                      {caso.settlementAmount && (
                        <p className="text-sm text-emerald-400">
                          {new Intl.NumberFormat('es-ES', {
                            style: 'currency',
                            currency: 'EUR',
                          }).format(caso.settlementAmount)}
                        </p>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Tendencias */}
            <div className="bg-theme-card border border-theme rounded-xl p-6">
              <h3 className="text-lg font-semibold text-theme-primary mb-4">Tendencias y Pronóstico</h3>
              
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={tendenciasData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.1)" />
                    <XAxis 
                      dataKey="mes"
                      stroke="#64748b"
                      tick={{ fill: '#64748b' }}
                    />
                    <YAxis 
                      stroke="#64748b"
                      tick={{ fill: '#64748b' }}
                      domain={[70, 100]}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'rgba(30, 41, 59, 0.9)',
                        border: '1px solid rgba(148, 163, 184, 0.2)',
                        borderRadius: '8px',
                      }}
                    />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="actual" 
                      name="Datos Reales" 
                      stroke="#3B82F6" 
                      strokeWidth={2}
                      dot={{ fill: '#3B82F6' }}
                    />
                    
                    <Line 
                      type="monotone" 
                      dataKey="predicho" 
                      name="Predicción" 
                      stroke="#10B981" 
                      strokeWidth={2}
                      strokeDasharray="5 5"
                      dot={{ fill: '#10B981' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              
              <div className="mt-4 flex items-center justify-center gap-6 text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-blue-500" />
                  <span className="text-theme-secondary">Datos históricos</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-emerald-500" />
                  <span className="text-theme-secondary">Predicción IA</span>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </AppLayout>
  );
}
