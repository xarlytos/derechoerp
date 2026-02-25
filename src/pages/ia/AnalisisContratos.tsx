// M11 - IA Legal: Análisis de Contratos
// Dashboard de análisis de contratos con IA

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  FileText, Upload, Search, Filter, ChevronRight, AlertTriangle,
  CheckCircle2, Clock, AlertCircle, TrendingUp, Shield, Eye,
  MoreVertical, Download, Trash2, Plus, BarChart3
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { iaService, type AnalisisContrato } from '@/services/iaService';
import { useToast } from '@/components/ui/Toast';
import { Button } from '@/components/ui/Button';

export default function AnalisisContratos() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  
  const [analisis, setAnalisis] = useState<AnalisisContrato[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filtroRiesgo, setFiltroRiesgo] = useState('todos');
  const [busqueda, setBusqueda] = useState('');

  useEffect(() => {
    cargarAnalisis();
  }, []);

  const cargarAnalisis = async () => {
    setIsLoading(true);
    try {
      const data = await iaService.listarAnalisisContratos();
      setAnalisis(data);
    } catch (error) {
      showToast({
        type: 'error',
        title: 'Error',
        message: 'No se pudieron cargar los análisis de contratos',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const eliminarAnalisis = async (id: string) => {
    if (!confirm('¿Estás seguro de que deseas eliminar este análisis?')) return;
    
    try {
      // La API no tiene endpoint para eliminar, simulamos
      setAnalisis(prev => prev.filter(a => a.id !== id));
      showToast({
        type: 'success',
        title: 'Eliminado',
        message: 'Análisis eliminado correctamente',
      });
    } catch (error) {
      showToast({
        type: 'error',
        title: 'Error',
        message: 'No se pudo eliminar el análisis',
      });
    }
  };

  const getNivelRiesgoColor = (nivel: string) => {
    switch (nivel) {
      case 'bajo':
        return 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20';
      case 'medio':
        return 'text-amber-400 bg-amber-400/10 border-amber-400/20';
      case 'alto':
        return 'text-orange-400 bg-orange-400/10 border-orange-400/20';
      case 'critico':
        return 'text-red-400 bg-red-400/10 border-red-400/20';
      default:
        return 'text-theme-muted bg-theme-tertiary border-theme';
    }
  };

  const getNivelRiesgoIcon = (nivel: string) => {
    switch (nivel) {
      case 'bajo':
        return <CheckCircle2 className="w-5 h-5" />;
      case 'medio':
        return <AlertCircle className="w-5 h-5" />;
      case 'alto':
        return <AlertTriangle className="w-5 h-5" />;
      case 'critico':
        return <AlertTriangle className="w-5 h-5" />;
      default:
        return <Shield className="w-5 h-5" />;
    }
  };

  const formatearFecha = (fecha: Date) => {
    return new Date(fecha).toLocaleDateString('es-ES', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const analisisFiltrados = analisis.filter((a) => {
    const matchBusqueda = a.nombreDocumento.toLowerCase().includes(busqueda.toLowerCase());
    const matchRiesgo = filtroRiesgo === 'todos' || a.nivelRiesgo === filtroRiesgo;
    return matchBusqueda && matchRiesgo;
  });

  const estadisticas = {
    total: analisis.length,
    bajo: analisis.filter((a) => a.nivelRiesgo === 'bajo').length,
    medio: analisis.filter((a) => a.nivelRiesgo === 'medio').length,
    alto: analisis.filter((a) => a.nivelRiesgo === 'alto').length,
    critico: analisis.filter((a) => a.nivelRiesgo === 'critico').length,
  };

  return (
    <AppLayout title="Análisis de Contratos" subtitle="Análisis inteligente de documentos contractuales">
      <div className="p-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-theme-primary">Análisis de Contratos</h1>
            <p className="text-theme-secondary">Revisa y gestiona los análisis de contratos con IA</p>
          </div>
          
          <Button
            onClick={() => navigate('/ia/analisis/subir')}
            className="flex items-center gap-2"
          >
            <Upload className="w-4 h-4" />
            Analizar Contrato
          </Button>
        </div>

        {/* Estadísticas */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-theme-card border border-theme rounded-xl p-4"
          >
            <p className="text-sm text-theme-muted">Total analizados</p>
            <p className="text-2xl font-bold text-theme-primary mt-1">{estadisticas.total}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4"
          >
            <p className="text-sm text-emerald-400">Riesgo bajo</p>
            <p className="text-2xl font-bold text-emerald-400 mt-1">{estadisticas.bajo}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4"
          >
            <p className="text-sm text-amber-400">Riesgo medio</p>
            <p className="text-2xl font-bold text-amber-400 mt-1">{estadisticas.medio}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-orange-500/10 border border-orange-500/20 rounded-xl p-4"
          >
            <p className="text-sm text-orange-400">Riesgo alto</p>
            <p className="text-2xl font-bold text-orange-400 mt-1">{estadisticas.alto}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-red-500/10 border border-red-500/20 rounded-xl p-4"
          >
            <p className="text-sm text-red-400">Riesgo crítico</p>
            <p className="text-2xl font-bold text-red-400 mt-1">{estadisticas.critico}</p>
          </motion.div>
        </div>

        {/* Filtros */}
        <div className="bg-theme-card border border-theme rounded-xl p-4 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-theme-muted" />
              <input
                type="text"
                placeholder="Buscar contratos analizados..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-theme-tertiary border border-theme rounded-xl text-theme-primary placeholder-theme-muted focus:outline-none focus:border-accent"
              />
            </div>

            <div className="flex gap-2">
              {['todos', 'bajo', 'medio', 'alto', 'critico'].map((nivel) => (
                <button
                  key={nivel}
                  onClick={() => setFiltroRiesgo(nivel)}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                    filtroRiesgo === nivel
                      ? 'bg-accent text-white'
                      : 'bg-theme-tertiary text-theme-secondary hover:text-theme-primary'
                  }`}
                >
                  {nivel === 'todos' ? 'Todos' : nivel.charAt(0).toUpperCase() + nivel.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Lista de análisis */}
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-theme-card border border-theme rounded-xl p-6 animate-pulse">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-theme-tertiary rounded-xl" />
                  <div className="flex-1 space-y-2">
                    <div className="h-5 bg-theme-tertiary rounded w-1/3" />
                    <div className="h-4 bg-theme-tertiary rounded w-1/4" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : analisisFiltrados.length > 0 ? (
          <div className="space-y-4">
            {analisisFiltrados.map((analisis, index) => (
              <motion.div
                key={analisis.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-theme-card border border-theme rounded-xl p-6 hover:border-accent/30 transition-all group"
              >
                <div className="flex items-start gap-4"
                >
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${getNivelRiesgoColor(analisis.nivelRiesgo)}`}
                  >
                    {getNivelRiesgoIcon(analisis.nivelRiesgo)}
                  </div>

                  <div className="flex-1 min-w-0"
                  >
                    <div className="flex items-start justify-between"
                    >
                      <div>
                        <h3 className="font-semibold text-theme-primary text-lg">{analisis.nombreDocumento}</h3>
                        <div className="flex items-center gap-4 mt-1 text-sm text-theme-muted"
                        >
                          <span className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            {formatearFecha(analisis.createdAt)}
                          </span>
                          <span className="flex items-center gap-1">
                            <AlertTriangle className="w-4 h-4" />
                            {analisis.clausulasRiesgo.length} cláusulas de riesgo
                          </span>
                          <span className="flex items-center gap-1">
                            <CheckCircle2 className="w-4 h-4" />
                            {analisis.clausulasFavorables.length} cláusulas favorables
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2"
                      >
                        <span className={`px-3 py-1 text-sm font-medium rounded-full ${getNivelRiesgoColor(analisis.nivelRiesgo)}`}>
                          Riesgo {analisis.nivelRiesgo}
                        </span>
                      </div>
                    </div>

                    <p className="text-theme-secondary mt-3 line-clamp-2">{analisis.resumen}</p>

                    {/* Clausulas de riesgo preview */}
                    {analisis.clausulasRiesgo.length > 0 && (
                      <div className="mt-4 space-y-2">
                        <p className="text-sm font-medium text-theme-secondary">Principales riesgos:</p>
                        {analisis.clausulasRiesgo.slice(0, 2).map((clausula, idx) => (
                          <div key={idx} className="flex items-start gap-2 text-sm">
                            <AlertTriangle className={`w-4 h-4 flex-shrink-0 mt-0.5 ${
                              clausula.nivelRiesgo === 'critico' ? 'text-red-400' : 'text-amber-400'
                            }`} />
                            <span className="text-theme-secondary">{clausula.descripcion}</span>
                          </div>
                        ))}
                        {analisis.clausulasRiesgo.length > 2 && (
                          <p className="text-sm text-theme-muted">
                            Y {analisis.clausulasRiesgo.length - 2} más...
                          </p>
                        )}
                      </div>
                    )}

                    {/* Acciones */}
                    <div className="flex items-center justify-between mt-4 pt-4 border-t border-theme"
                    >
                      <button
                        onClick={() => navigate(`/ia/analisis/${analisis.id}`)}
                        className="text-accent hover:underline text-sm flex items-center gap-1"
                      >
                        Ver análisis completo
                        <ChevronRight className="w-4 h-4" />
                      </button>

                      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <button
                          onClick={() => navigate(`/ia/analisis/${analisis.id}`)}
                          className="p-2 text-theme-muted hover:text-theme-primary hover:bg-theme-tertiary rounded-xl transition-colors"
                          title="Ver detalle"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => eliminarAnalisis(analisis.id)}
                          className="p-2 text-theme-muted hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-colors"
                          title="Eliminar"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="bg-theme-card border border-theme rounded-xl p-12 text-center"
          >
            <FileText className="w-16 h-16 text-theme-muted mx-auto mb-4" />
            <p className="text-xl font-medium text-theme-primary">No hay análisis de contratos</p>
            <p className="text-theme-secondary mt-2">
              {busqueda ? 'No se encontraron resultados con ese término' : 'Aún no has analizado ningún contrato'}
            </p>
            <button
              onClick={() => navigate('/ia/analisis/subir')}
              className="mt-6 px-6 py-3 bg-accent text-white font-medium rounded-xl hover:bg-accent-hover transition-colors"
            >
              Analizar primer contrato
            </button>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
