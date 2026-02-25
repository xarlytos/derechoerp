// M11 - IA Legal: Predicciones
// Dashboard de análisis predictivo de casos

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Brain, TrendingUp, Clock, DollarSign, AlertTriangle,
  BarChart3, PieChart, Activity, ChevronRight, Plus,
  Search, Filter, FileText, Scale, RefreshCw, Target
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { useToast } from '@/components/ui/Toast';
import { Button } from '@/components/ui/Button';

// Mock data para predicciones
const prediccionesMock = [
  {
    id: '1',
    expedienteId: 'EXP-2024-001',
    titulo: 'Demanda por incumplimiento contractual',
    materia: 'civil',
    probabilidadExito: 75,
    duracionEstimada: '8-12 meses',
    costeEstimado: '3.500 - 5.000 €',
    riesgo: 'medio',
    recomendaciones: 3,
    fechaPrediccion: '2024-02-20',
  },
  {
    id: '2',
    expedienteId: 'EXP-2024-002',
    titulo: 'Despido improcedente',
    materia: 'laboral',
    probabilidadExito: 85,
    duracionEstimada: '4-6 meses',
    costeEstimado: '1.500 - 2.500 €',
    riesgo: 'bajo',
    recomendaciones: 2,
    fechaPrediccion: '2024-02-18',
  },
  {
    id: '3',
    expedienteId: 'EXP-2024-003',
    titulo: 'Reclamación de cantidad',
    materia: 'civil',
    probabilidadExito: 60,
    duracionEstimada: '12-18 meses',
    costeEstimado: '4.000 - 6.500 €',
    riesgo: 'alto',
    recomendaciones: 5,
    fechaPrediccion: '2024-02-15',
  },
];

const tendenciasMock = [
  { mes: 'Ene', casos: 12, exito: 75 },
  { mes: 'Feb', casos: 15, exito: 68 },
  { mes: 'Mar', casos: 18, exito: 72 },
  { mes: 'Abr', casos: 14, exito: 80 },
  { mes: 'May', casos: 20, exito: 77 },
  { mes: 'Jun', casos: 16, exito: 74 },
];

export default function Predicciones() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  
  const [predicciones, setPredicciones] = useState(prediccionesMock);
  const [isLoading, setIsLoading] = useState(false);
  const [filtroMateria, setFiltroMateria] = useState('todos');

  const getRiesgoColor = (riesgo: string) => {
    switch (riesgo) {
      case 'bajo':
        return 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20';
      case 'medio':
        return 'text-amber-400 bg-amber-400/10 border-amber-400/20';
      case 'alto':
        return 'text-orange-400 bg-orange-400/10 border-orange-400/20';
      case 'critico':
        return 'text-red-400 bg-red-400/10 border-red-400/20';
      default:
        return 'text-theme-muted bg-theme-tertiary';
    }
  };

  const getProbabilidadColor = (prob: number) => {
    if (prob >= 70) return 'text-emerald-400';
    if (prob >= 50) return 'text-amber-400';
    return 'text-red-400';
  };

  const getMateriaNombre = (materia: string) => {
    const materias: Record<string, string> = {
      civil: 'Civil',
      penal: 'Penal',
      laboral: 'Laboral',
      administrativo: 'Administrativo',
      mercantil: 'Mercantil',
    };
    return materias[materia] || materia;
  };

  return (
    <AppLayout title="Predicciones" subtitle="Análisis predictivo de casos con IA">
      <div className="p-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-theme-primary">Análisis Predictivo</h1>
            <p className="text-theme-secondary">Predicciones basadas en IA sobre duración, costes y resultados</p>
          </div>
          
          <Button
            onClick={() => navigate('/informes/predictivo')}
            className="flex items-center gap-2"
          >
            <Brain className="w-4 h-4" />
            Nuevo Análisis
          </Button>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-theme-card border border-theme rounded-xl p-5"
          >
            <div className="flex items-center justify-between mb-3">
              <Brain className="w-6 h-6 text-accent" />
              <span className="text-xs text-emerald-400 flex items-center gap-1">
                <TrendingUp className="w-3 h-3" />
                +12%
              </span>
            </div>
            <p className="text-3xl font-bold text-theme-primary">{predicciones.length}</p>
            <p className="text-sm text-theme-muted">Casos analizados</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-theme-card border border-theme rounded-xl p-5"
          >
            <div className="flex items-center justify-between mb-3">
              <Target className="w-6 h-6 text-accent" />
              <span className="text-xs text-emerald-400 flex items-center gap-1">
                <TrendingUp className="w-3 h-3" />
                +5%
              </span>
            </div>
            <p className="text-3xl font-bold text-theme-primary">73%</p>
            <p className="text-sm text-theme-muted">Tasa de éxito promedio</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-theme-card border border-theme rounded-xl p-5"
          >
            <div className="flex items-center justify-between mb-3">
              <Clock className="w-6 h-6 text-accent" />
              <span className="text-xs text-amber-400 flex items-center gap-1">
                <TrendingUp className="w-3 h-3" />
                -8%
              </span>
            </div>
            <p className="text-3xl font-bold text-theme-primary">8.5</p>
            <p className="text-sm text-theme-muted">Meses de duración media</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-theme-card border border-theme rounded-xl p-5"
          >
            <div className="flex items-center justify-between mb-3">
              <DollarSign className="w-6 h-6 text-accent" />
              <span className="text-xs text-emerald-400 flex items-center gap-1">
                <TrendingUp className="w-3 h-3" />
                -3%
              </span>
            </div>
            <p className="text-3xl font-bold text-theme-primary">3.200€</p>
            <p className="text-sm text-theme-muted">Coste medio estimado</p>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Lista de predicciones */}
          <div className="lg:col-span-2">
            <div className="bg-theme-card border border-theme rounded-xl">
              <div className="p-4 border-b border-theme flex items-center justify-between">
                <h2 className="font-semibold text-theme-primary flex items-center gap-2">
                  <BarChart3 className="w-5 h-5" />
                  Predicciones recientes
                </h2>
                <select
                  value={filtroMateria}
                  onChange={(e) => setFiltroMateria(e.target.value)}
                  className="px-3 py-1.5 bg-theme-tertiary border border-theme rounded-lg text-sm text-theme-primary"
                >
                  <option value="todos">Todas las materias</option>
                  <option value="civil">Civil</option>
                  <option value="laboral">Laboral</option>
                  <option value="penal">Penal</option>
                </select>
              </div>

              <div className="divide-y divide-theme">
                {predicciones.map((prediccion, index) => (
                  <motion.div
                    key={prediccion.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="p-4 hover:bg-theme-tertiary/50 transition-colors group cursor-pointer"
                    onClick={() => navigate(`/informes/predictivo/${prediccion.id}`)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs text-theme-muted">{prediccion.expedienteId}</span>
                          <span className="text-xs px-2 py-0.5 bg-theme-tertiary text-theme-secondary rounded-full">
                            {getMateriaNombre(prediccion.materia)}
                          </span>
                        </div>
                        
                        <h3 className="font-medium text-theme-primary">{prediccion.titulo}</h3>
                        
                        <div className="flex items-center gap-4 mt-2 text-sm text-theme-secondary">
                          <span className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            {prediccion.duracionEstimada}
                          </span>
                          <span className="flex items-center gap-1">
                            <DollarSign className="w-4 h-4" />
                            {prediccion.costeEstimado}
                          </span>
                        </div>
                      </div>

                      <div className="text-right">
                        <div className={`text-2xl font-bold ${getProbabilidadColor(prediccion.probabilidadExito)}`}>
                          {prediccion.probabilidadExito}%
                        </div>
                        <p className="text-xs text-theme-muted">prob. éxito</p>
                        
                        <span className={`inline-block mt-2 px-2 py-0.5 text-xs rounded-full border ${getRiesgoColor(prediccion.riesgo)}`}>
                          Riesgo {prediccion.riesgo}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>

              <div className="p-4 border-t border-theme">
                <button
                  onClick={() => navigate('/informes/predictivo')}
                  className="w-full py-2 text-center text-accent hover:bg-accent/10 rounded-xl transition-colors text-sm"
                >
                  Ver todas las predicciones
                </button>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Tendencias */}
            <div className="bg-theme-card border border-theme rounded-xl p-4">
              <h3 className="font-semibold text-theme-primary mb-4 flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                Tendencias
              </h3>

              <div className="space-y-4">
                <div>
                  <p className="text-sm text-theme-secondary mb-2">Tasa de éxito por mes</p>
                  <div className="h-32 flex items-end justify-between gap-1">
                    {tendenciasMock.map((t, i) => (
                      <div key={i} className="flex-1 flex flex-col items-center gap-1">
                        <div
                          className="w-full bg-accent/20 rounded-t"
                          style={{ height: `${t.exito}%` }}
                        >
                          <div
                            className="w-full bg-accent rounded-t transition-all"
                            style={{ height: `${t.exito}%` }}
                          />
                        </div>
                        <span className="text-xs text-theme-muted">{t.mes}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-theme">
                  <p className="text-sm text-theme-secondary mb-2">Casos por materia</p>
                  <div className="space-y-2">
                    {[
                      { materia: 'Civil', porcentaje: 45, color: 'bg-blue-400' },
                      { materia: 'Laboral', porcentaje: 30, color: 'bg-emerald-400' },
                      { materia: 'Penal', porcentaje: 15, color: 'bg-amber-400' },
                      { materia: 'Otras', porcentaje: 10, color: 'bg-purple-400' },
                    ].map((item) => (
                      <div key={item.materia}>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-theme-secondary">{item.materia}</span>
                          <span className="text-theme-muted">{item.porcentaje}%</span>
                        </div>
                        <div className="h-2 bg-theme-tertiary rounded-full">
                          <div
                            className={`h-full ${item.color} rounded-full`}
                            style={{ width: `${item.porcentaje}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Acciones rápidas */}
            <div className="bg-gradient-to-br from-accent/10 to-purple-500/10 border border-accent/20 rounded-xl p-4">
              <h3 className="font-semibold text-theme-primary mb-3">Acciones rápidas</h3>
              
              <div className="space-y-2">
                <button
                  onClick={() => navigate('/informes/predictivo/nuevo')}
                  className="w-full text-left p-3 bg-theme-card/50 rounded-xl hover:bg-theme-card transition-colors flex items-center gap-3"
                >
                  <Plus className="w-4 h-4 text-accent" />
                  <span className="text-sm text-theme-primary">Nuevo análisis predictivo</span>
                </button>

                <button
                  onClick={() => navigate('/informes/comparativa')}
                  className="w-full text-left p-3 bg-theme-card/50 rounded-xl hover:bg-theme-card transition-colors flex items-center gap-3"
                >
                  <BarChart3 className="w-4 h-4 text-accent" />
                  <span className="text-sm text-theme-primary">Comparativa de casos</span>
                </button>

                <button
                  onClick={() => navigate('/informes/exportar')}
                  className="w-full text-left p-3 bg-theme-card/50 rounded-xl hover:bg-theme-card transition-colors flex items-center gap-3"
                >
                  <FileText className="w-4 h-4 text-accent" />
                  <span className="text-sm text-theme-primary">Exportar informe</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
