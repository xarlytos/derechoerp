import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowLeft, Clock, Play, Pause, Square, Save, Calendar,
  Briefcase, FileText, DollarSign, CheckCircle, AlertCircle,
  Loader2, History, Tag, ChevronDown, Plus, X, Timer
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { useRole } from '@/hooks/useRole';
import { useTiempo } from '@/hooks/useTiempo';
import { tiempoService, type RegistroTiempo, type TipoRegistroTiempo } from '@/services/tiempoService';

// Simulación de expedientes
const EXPEDIENTES_MOCK = [
  { id: 'exp-001', numeroExpediente: 'EXP-2026-001', titulo: 'Contrato TechCorp SL', cliente: 'TechCorp SL', tarifa: 150 },
  { id: 'exp-002', numeroExpediente: 'EXP-2026-002', titulo: 'Demanda Laboral María García', cliente: 'María García', tarifa: 120 },
  { id: 'exp-003', numeroExpediente: 'EXP-2026-003', titulo: 'Fusión InnovateLab SA', cliente: 'InnovateLab SA', tarifa: 200 },
  { id: 'exp-004', numeroExpediente: 'EXP-2026-004', titulo: 'Propiedad Intelectual GlobalTech', cliente: 'GlobalTech Inc', tarifa: 180 },
  { id: 'exp-005', numeroExpediente: 'INTERNO', titulo: 'Trabajo Interno', cliente: 'Bufete', tarifa: 0 },
];

const TIPOS_REGISTRO: { value: TipoRegistroTiempo; label: string; color: string }[] = [
  { value: 'TRABAJO_LEGAL', label: 'Trabajo Legal', color: 'text-blue-400' },
  { value: 'REUNION_CLIENTE', label: 'Reunión Cliente', color: 'text-emerald-400' },
  { value: 'INVESTIGACION', label: 'Investigación', color: 'text-purple-400' },
  { value: 'DOCUMENTACION', label: 'Documentación', color: 'text-amber-400' },
  { value: 'ADMINISTRATIVO', label: 'Administrativo', color: 'text-slate-400' },
  { value: 'INTERNO', label: 'Interno', color: 'text-pink-400' },
  { value: 'OTRO', label: 'Otro', color: 'text-cyan-400' },
];

export default function RegistroHoras() {
  const navigate = useNavigate();
  const { role } = useRole();
  const { createRegistro, registros, fetchRegistros } = useTiempo();
  
  const [activeTab, setActiveTab] = useState<'nuevo' | 'recientes'>('nuevo');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState<{message: string; type: 'success' | 'error'} | null>(null);
  
  // Timer states
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [timerStartTime, setTimerStartTime] = useState<Date | null>(null);
  const [timerExpedienteId, setTimerExpedienteId] = useState('');
  
  // Form states
  const [formData, setFormData] = useState({
    expedienteId: '',
    descripcion: '',
    fecha: new Date().toISOString().split('T')[0],
    horas: '',
    minutos: '',
    tarifa: '',
    facturable: true,
    tipo: 'TRABAJO_LEGAL' as TipoRegistroTiempo,
    tags: [] as string[],
    tagInput: '',
  });

  // Load recent entries on mount
  useEffect(() => {
    fetchRegistros({ limit: 10 });
  }, [fetchRegistros]);

  // Timer effect
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isTimerRunning) {
      interval = setInterval(() => {
        setTimerSeconds(s => s + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning]);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleStartTimer = () => {
    if (!timerExpedienteId) {
      showToast('Selecciona un expediente primero', 'error');
      return;
    }
    setIsTimerRunning(true);
    setTimerStartTime(new Date());
  };

  const handlePauseTimer = () => {
    setIsTimerRunning(false);
  };

  const handleStopTimer = async () => {
    if (!timerExpedienteId || timerSeconds === 0) return;
    
    const horas = Math.round((timerSeconds / 3600) * 100) / 100;
    const expediente = EXPEDIENTES_MOCK.find(e => e.id === timerExpedienteId);
    
    try {
      await createRegistro({
        descripcion: `Registro desde cronómetro - ${formatTime(timerSeconds)}`,
        fecha: new Date().toISOString().split('T')[0],
        horas,
        tipo: 'TRABAJO_LEGAL',
        facturable: expediente?.tarifa ? expediente.tarifa > 0 : false,
        tarifa: expediente?.tarifa,
        expedienteId: timerExpedienteId,
      });
      
      showToast('Tiempo registrado correctamente');
      setTimerSeconds(0);
      setIsTimerRunning(false);
      setTimerStartTime(null);
      setTimerExpedienteId('');
      fetchRegistros({ limit: 10 });
    } catch (error) {
      console.error('Error registrando tiempo:', error);
      showToast('Error al registrar el tiempo', 'error');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.descripcion.trim()) {
      showToast('La descripción es obligatoria', 'error');
      return;
    }
    
    const horas = parseFloat(formData.horas) || 0;
    const minutos = parseFloat(formData.minutos) || 0;
    const totalHoras = horas + (minutos / 60);
    
    if (totalHoras <= 0) {
      showToast('Debes ingresar un tiempo válido', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      await createRegistro({
        descripcion: formData.descripcion,
        fecha: formData.fecha,
        horas: totalHoras,
        tipo: formData.tipo,
        facturable: formData.facturable,
        tarifa: formData.tarifa ? parseFloat(formData.tarifa) : undefined,
        expedienteId: formData.expedienteId || undefined,
      });
      
      showToast('Registro guardado correctamente');
      
      // Reset form
      setFormData({
        expedienteId: '',
        descripcion: '',
        fecha: new Date().toISOString().split('T')[0],
        horas: '',
        minutos: '',
        tarifa: '',
        facturable: true,
        tipo: 'TRABAJO_LEGAL',
        tags: [],
        tagInput: '',
      });
      
      fetchRegistros({ limit: 10 });
    } catch (error) {
      console.error('Error guardando registro:', error);
      showToast('Error al guardar el registro', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddTag = () => {
    if (formData.tagInput.trim() && !formData.tags.includes(formData.tagInput.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, prev.tagInput.trim()],
        tagInput: '',
      }));
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove),
    }));
  };

  const getExpedienteTarifa = (expedienteId: string) => {
    const expediente = EXPEDIENTES_MOCK.find(e => e.id === expedienteId);
    return expediente?.tarifa || 0;
  };

  const formatHoras = (horas: number) => {
    const h = Math.floor(horas);
    const m = Math.round((horas - h) * 60);
    return m > 0 ? `${h}h ${m}m` : `${h}h`;
  };

  return (
    <AppLayout title="Registro de Horas" subtitle="Registra tu tiempo de trabajo">
      <main className="flex-1 overflow-y-auto p-6 lg:p-8 bg-theme-primary">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <button
            onClick={() => navigate('/tiempo/tracking')}
            className="flex items-center gap-2 text-theme-secondary hover:text-accent transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver a Tracking</span>
          </button>
        </motion.div>

        {/* Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex gap-2 mb-6"
        >
          <button
            onClick={() => setActiveTab('nuevo')}
            className={`px-6 py-3 rounded-xl font-medium transition-all ${
              activeTab === 'nuevo'
                ? 'bg-accent text-slate-950'
                : 'bg-theme-card text-theme-secondary hover:text-theme-primary'
            }`}
          >
            <Clock className="w-4 h-4 inline mr-2" />
            Nuevo Registro
          </button>
          <button
            onClick={() => setActiveTab('recientes')}
            className={`px-6 py-3 rounded-xl font-medium transition-all ${
              activeTab === 'recientes'
                ? 'bg-accent text-slate-950'
                : 'bg-theme-card text-theme-secondary hover:text-theme-primary'
            }`}
          >
            <History className="w-4 h-4 inline mr-2" />
            Registros Recientes
          </button>
        </motion.div>

        <AnimatePresence mode="wait">
          {activeTab === 'nuevo' && (
            <motion.div
              key="nuevo"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid grid-cols-1 lg:grid-cols-2 gap-6"
            >
              {/* Cronómetro */}
              <div className="bg-theme-card border border-theme rounded-2xl p-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 bg-accent/20 rounded-xl flex items-center justify-center">
                    <Timer className="w-6 h-6 text-accent" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-theme-primary">Cronómetro</h2>
                    <p className="text-sm text-theme-secondary">Registra tiempo en tiempo real</p>
                  </div>
                </div>

                <div className="text-center mb-6">
                  <div className="text-6xl font-bold text-theme-primary font-mono mb-2">
                    {formatTime(timerSeconds)}
                  </div>
                  <p className="text-theme-tertiary text-sm">
                    {isTimerRunning ? 'Contando...' : timerSeconds > 0 ? 'Pausado' : 'Listo para iniciar'}
                  </p>
                </div>

                <div className="mb-6">
                  <label className="block text-sm font-medium text-theme-primary mb-2">
                    <Briefcase className="w-4 h-4 inline mr-1" /> Expediente
                  </label>
                  <select
                    value={timerExpedienteId}
                    onChange={(e) => setTimerExpedienteId(e.target.value)}
                    disabled={isTimerRunning}
                    className="w-full px-4 py-3 bg-theme-tertiary/50 border border-theme rounded-xl text-theme-primary focus:outline-none focus:border-accent transition-colors disabled:opacity-50"
                  >
                    <option value="">Seleccionar expediente...</option>
                    {EXPEDIENTES_MOCK.map(exp => (
                      <option key={exp.id} value={exp.id}>
                        {exp.numeroExpediente} - {exp.titulo}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex gap-3">
                  {!isTimerRunning ? (
                    <button
                      onClick={handleStartTimer}
                      disabled={!timerExpedienteId}
                      className="flex-1 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-medium rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Play className="w-5 h-5" />
                      Iniciar
                    </button>
                  ) : (
                    <button
                      onClick={handlePauseTimer}
                      className="flex-1 py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-medium rounded-xl transition-colors flex items-center justify-center gap-2"
                    >
                      <Pause className="w-5 h-5" />
                      Pausar
                    </button>
                  )}
                  <button
                    onClick={handleStopTimer}
                    disabled={timerSeconds === 0}
                    className="flex-1 py-3 bg-accent hover:bg-amber-400 text-slate-950 font-medium rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Square className="w-5 h-5" />
                    Guardar
                  </button>
                </div>
              </div>

              {/* Formulario manual */}
              <div className="bg-theme-card border border-theme rounded-2xl p-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
                    <FileText className="w-6 h-6 text-blue-400" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-theme-primary">Registro Manual</h2>
                    <p className="text-sm text-theme-secondary">Registra tiempo manualmente</p>
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-theme-primary mb-2">
                      <Briefcase className="w-4 h-4 inline mr-1" /> Expediente
                    </label>
                    <select
                      value={formData.expedienteId}
                      onChange={(e) => {
                        const tarifa = getExpedienteTarifa(e.target.value);
                        setFormData(prev => ({
                          ...prev,
                          expedienteId: e.target.value,
                          tarifa: tarifa > 0 ? tarifa.toString() : '',
                          facturable: tarifa > 0,
                        }));
                      }}
                      className="w-full px-4 py-3 bg-theme-tertiary/50 border border-theme rounded-xl text-theme-primary focus:outline-none focus:border-accent transition-colors"
                    >
                      <option value="">Sin expediente</option>
                      {EXPEDIENTES_MOCK.map(exp => (
                        <option key={exp.id} value={exp.id}>
                          {exp.numeroExpediente} - {exp.titulo}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-theme-primary mb-2">
                      <FileText className="w-4 h-4 inline mr-1" /> Descripción
                    </label>
                    <textarea
                      value={formData.descripcion}
                      onChange={(e) => setFormData(prev => ({ ...prev, descripcion: e.target.value }))}
                      placeholder="Describe la actividad realizada..."
                      rows={3}
                      className="w-full px-4 py-3 bg-theme-tertiary/50 border border-theme rounded-xl text-theme-primary placeholder-theme-tertiary focus:outline-none focus:border-accent transition-colors resize-none"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-theme-primary mb-2">
                        <Clock className="w-4 h-4 inline mr-1" /> Horas
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="1"
                        value={formData.horas}
                        onChange={(e) => setFormData(prev => ({ ...prev, horas: e.target.value }))}
                        placeholder="0"
                        className="w-full px-4 py-3 bg-theme-tertiary/50 border border-theme rounded-xl text-theme-primary placeholder-theme-tertiary focus:outline-none focus:border-accent transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-theme-primary mb-2">
                        Minutos
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="59"
                        step="1"
                        value={formData.minutos}
                        onChange={(e) => setFormData(prev => ({ ...prev, minutos: e.target.value }))}
                        placeholder="0"
                        className="w-full px-4 py-3 bg-theme-tertiary/50 border border-theme rounded-xl text-theme-primary placeholder-theme-tertiary focus:outline-none focus:border-accent transition-colors"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-theme-primary mb-2">
                        <Calendar className="w-4 h-4 inline mr-1" /> Fecha
                      </label>
                      <input
                        type="date"
                        value={formData.fecha}
                        onChange={(e) => setFormData(prev => ({ ...prev, fecha: e.target.value }))}
                        className="w-full px-4 py-3 bg-theme-tertiary/50 border border-theme rounded-xl text-theme-primary focus:outline-none focus:border-accent transition-colors"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-theme-primary mb-2">
                        Tipo de Actividad
                      </label>
                      <select
                        value={formData.tipo}
                        onChange={(e) => setFormData(prev => ({ ...prev, tipo: e.target.value as TipoRegistroTiempo }))}
                        className="w-full px-4 py-3 bg-theme-tertiary/50 border border-theme rounded-xl text-theme-primary focus:outline-none focus:border-accent transition-colors"
                      >
                        {TIPOS_REGISTRO.map(tipo => (
                          <option key={tipo.value} value={tipo.value}>
                            {tipo.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-theme-primary mb-2">
                        <DollarSign className="w-4 h-4 inline mr-1" /> Tarifa (€/h)
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={formData.tarifa}
                        onChange={(e) => setFormData(prev => ({ ...prev, tarifa: e.target.value }))}
                        placeholder="0.00"
                        className="w-full px-4 py-3 bg-theme-tertiary/50 border border-theme rounded-xl text-theme-primary placeholder-theme-tertiary focus:outline-none focus:border-accent transition-colors"
                      />
                    </div>
                    <div className="flex items-end">
                      <label className="flex items-center gap-3 p-3 bg-theme-tertiary/30 rounded-xl cursor-pointer w-full">
                        <input
                          type="checkbox"
                          checked={formData.facturable}
                          onChange={(e) => setFormData(prev => ({ ...prev, facturable: e.target.checked }))}
                          className="w-5 h-5 accent-accent"
                        />
                        <span className="text-theme-primary">Facturable al cliente</span>
                      </label>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-theme-primary mb-2">
                      <Tag className="w-4 h-4 inline mr-1" /> Etiquetas
                    </label>
                    <div className="flex gap-2 mb-2">
                      <input
                        type="text"
                        value={formData.tagInput}
                        onChange={(e) => setFormData(prev => ({ ...prev, tagInput: e.target.value }))}
                        onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                        placeholder="Añadir etiqueta..."
                        className="flex-1 px-4 py-2 bg-theme-tertiary/50 border border-theme rounded-xl text-theme-primary placeholder-theme-tertiary focus:outline-none focus:border-accent transition-colors"
                      />
                      <button
                        type="button"
                        onClick={handleAddTag}
                        className="px-4 py-2 bg-accent text-slate-950 font-medium rounded-xl hover:bg-amber-400 transition-colors"
                      >
                        <Plus className="w-5 h-5" />
                      </button>
                    </div>
                    {formData.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {formData.tags.map((tag, index) => (
                          <span
                            key={index}
                            className="inline-flex items-center gap-1 px-3 py-1 bg-accent/20 text-accent rounded-lg text-sm"
                          >
                            {tag}
                            <button
                              type="button"
                              onClick={() => handleRemoveTag(tag)}
                              className="hover:text-amber-400"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3 bg-accent text-slate-950 font-medium rounded-xl hover:bg-amber-400 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Guardando...
                      </>
                    ) : (
                      <>
                        <Save className="w-5 h-5" />
                        Guardar Registro
                      </>
                    )}
                  </button>
                </form>
              </div>
            </motion.div>
          )}

          {activeTab === 'recientes' && (
            <motion.div
              key="recientes"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-theme-card border border-theme rounded-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-theme">
                <h2 className="text-xl font-bold text-theme-primary">Registros Recientes</h2>
                <p className="text-sm text-theme-secondary">Tus últimos registros de tiempo</p>
              </div>
              
              <div className="divide-y divide-theme">
                {registros.length === 0 ? (
                  <div className="p-8 text-center text-theme-secondary">
                    <Clock className="w-12 h-12 mx-auto mb-3 opacity-30" />
                    <p>No hay registros recientes</p>
                    <p className="text-sm opacity-70">Comienza registrando tu tiempo</p>
                  </div>
                ) : (
                  registros.map((registro, index) => (
                    <motion.div
                      key={registro.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="p-4 hover:bg-theme-tertiary/20 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-sm font-medium text-theme-primary truncate">
                              {registro.descripcion}
                            </span>
                            {registro.facturable && (
                              <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 rounded text-xs">
                                Facturable
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-4 text-sm text-theme-secondary">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              {registro.fecha}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {formatHoras(registro.horas)}
                            </span>
                            {registro.expediente && (
                              <span className="flex items-center gap-1">
                                <Briefcase className="w-3 h-3" />
                                {registro.expediente.numeroExpediente}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="text-right">
                          {registro.tarifa && registro.facturable && (
                            <div className="text-accent font-medium">
                              €{(registro.horas * registro.tarifa).toFixed(2)}
                            </div>
                          )}
                          <div className="text-xs text-theme-tertiary">
                            {TIPOS_REGISTRO.find(t => t.value === registro.tipo)?.label}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Toast */}
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 50 }}
              className={`fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl shadow-lg flex items-center gap-3 ${
                toast.type === 'success' ? 'bg-emerald-500' : 'bg-red-500'
              } text-slate-950 font-medium`}
            >
              {toast.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
              {toast.message}
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </AppLayout>
  );
}
