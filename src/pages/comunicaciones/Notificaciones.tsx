import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Bell, Check, CheckCheck, Trash2, Settings, Search,
  AlertCircle, Gavel, CheckSquare, MessageSquare, FileText,
  DollarSign, Settings2, Filter, X, ChevronRight,
  Activity, Zap, Target, FileCheck, ArrowRight, Loader2
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { notificacionesService, type Notificacion, type TipoNotificacion } from '@/services';
import { useToast } from '@/hooks/useToast';

type Category = 'all' | 'urgent' | 'unread' | TipoNotificacion;

const CATEGORIES: { id: Category; label: string; icon: typeof Bell; color: string }[] = [
  { id: 'all', label: 'Todas', icon: Bell, color: 'text-theme-primary' },
  { id: 'urgent', label: 'Urgentes', icon: Zap, color: 'text-red-400' },
  { id: 'unread', label: 'Sin leer', icon: Target, color: 'text-amber-400' },
  { id: 'deadline', label: 'Vencimientos', icon: AlertCircle, color: 'text-orange-400' },
  { id: 'hearing', label: 'Audiencias', icon: Gavel, color: 'text-blue-400' },
  { id: 'task', label: 'Tareas', icon: CheckSquare, color: 'text-emerald-400' },
  { id: 'message', label: 'Mensajes', icon: MessageSquare, color: 'text-purple-400' },
  { id: 'document', label: 'Documentos', icon: FileText, color: 'text-teal-400' },
  { id: 'expense', label: 'Gastos', icon: DollarSign, color: 'text-cyan-400' },
  { id: 'approval', label: 'Aprobaciones', icon: FileCheck, color: 'text-pink-400' },
  { id: 'system', label: 'Sistema', icon: Settings2, color: 'text-slate-400' },
];

const TIPO_ICON: Record<TipoNotificacion, typeof Bell> = {
  system: Settings2,
  deadline: AlertCircle,
  task: CheckSquare,
  message: MessageSquare,
  hearing: Gavel,
  document: FileText,
  approval: FileCheck,
  expense: DollarSign,
};

const PRIORIDAD_COLOR: Record<string, string> = {
  urgent: 'bg-red-500/20 text-red-400',
  high: 'bg-orange-500/20 text-orange-400',
  normal: 'bg-blue-500/20 text-blue-400',
  low: 'bg-theme-tertiary text-theme-secondary',
};

export default function Notificaciones() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  
  const [notificaciones, setNotificaciones] = useState<Notificacion[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<Category>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedNotification, setSelectedNotification] = useState<Notificacion | null>(null);
  const [stats, setStats] = useState({ total: 0, noLeidas: 0, urgentes: 0 });

  useEffect(() => {
    cargarNotificaciones();
    cargarEstadisticas();
  }, [selectedCategory]);

  const cargarNotificaciones = async () => {
    try {
      setLoading(true);
      const response = await notificacionesService.getNotificaciones({
        page: 1,
        limit: 50,
        tipo: selectedCategory === 'all' || selectedCategory === 'urgent' || selectedCategory === 'unread' 
          ? undefined 
          : selectedCategory,
        soloNoLeidas: selectedCategory === 'unread',
        soloUrgentes: selectedCategory === 'urgent',
      });
      setNotificaciones(response.data);
    } catch (error) {
      console.error('Error al cargar notificaciones:', error);
      showToast('Error al cargar notificaciones', 'error');
    } finally {
      setLoading(false);
    }
  };

  const cargarEstadisticas = async () => {
    try {
      const response = await notificacionesService.getEstadisticas();
      setStats(response.data);
    } catch (error) {
      console.error('Error al cargar estadísticas:', error);
    }
  };

  const markAsRead = async (id: string) => {
    try {
      await notificacionesService.marcarComoLeida(id);
      setNotificaciones(prev => prev.map(n => 
        n.id === id ? { ...n, leido: true, fechaLectura: new Date().toISOString() } : n
      ));
      cargarEstadisticas();
    } catch (error) {
      showToast('Error al marcar como leída', 'error');
    }
  };

  const markAllAsRead = async () => {
    try {
      await notificacionesService.marcarTodasComoLeidas();
      setNotificaciones(prev => prev.map(n => ({ ...n, leido: true })));
      cargarEstadisticas();
      showToast('Todas las notificaciones marcadas como leídas', 'success');
    } catch (error) {
      showToast('Error al marcar como leídas', 'error');
    }
  };

  const deleteNotification = async (id: string) => {
    try {
      await notificacionesService.eliminarNotificacion(id);
      setNotificaciones(prev => prev.filter(n => n.id !== id));
      if (selectedNotification?.id === id) {
        setSelectedNotification(null);
      }
      cargarEstadisticas();
      showToast('Notificación eliminada', 'success');
    } catch (error) {
      showToast('Error al eliminar notificación', 'error');
    }
  };

  const handleActionClick = (notificacion: Notificacion) => {
    if (!notificacion.leido) {
      markAsRead(notificacion.id);
    }
    if (notificacion.actionUrl) {
      navigate(notificacion.actionUrl);
    }
  };

  const filteredNotifications = useMemo(() => {
    if (!searchQuery) return notificaciones;
    return notificaciones.filter(n => 
      n.titulo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.mensaje.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [notificaciones, searchQuery]);

  const groupedNotifications = useMemo(() => {
    const groups: { label: string; data: Notificacion[] }[] = [];
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    
    const ayer = new Date(hoy);
    ayer.setDate(ayer.getDate() - 1);
    
    const estaSemana = new Date(hoy);
    estaSemana.setDate(estaSemana.getDate() - 7);

    const hoyNotifs = filteredNotifications.filter(n => new Date(n.createdAt) >= hoy);
    const ayerNotifs = filteredNotifications.filter(n => {
      const date = new Date(n.createdAt);
      return date >= ayer && date < hoy;
    });
    const semanaNotifs = filteredNotifications.filter(n => {
      const date = new Date(n.createdAt);
      return date >= estaSemana && date < ayer;
    });
    const anterioresNotifs = filteredNotifications.filter(n => new Date(n.createdAt) < estaSemana);

    if (hoyNotifs.length) groups.push({ label: 'Hoy', data: hoyNotifs });
    if (ayerNotifs.length) groups.push({ label: 'Ayer', data: ayerNotifs });
    if (semanaNotifs.length) groups.push({ label: 'Esta semana', data: semanaNotifs });
    if (anterioresNotifs.length) groups.push({ label: 'Anteriores', data: anterioresNotifs });

    return groups;
  }, [filteredNotifications]);

  const headerActions = (
    <div className="flex items-center gap-2">
      <button 
        onClick={markAllAsRead}
        disabled={stats.noLeidas === 0}
        className="hidden sm:flex items-center gap-2 px-4 py-2 bg-theme-secondary text-theme-primary font-medium rounded-xl hover:bg-theme-tertiary transition-colors border border-theme disabled:opacity-50"
      >
        <CheckCheck className="w-4 h-4" />
        <span className="hidden lg:inline">Todo leído</span>
      </button>
      <button 
        onClick={() => navigate('/comunicaciones/notificaciones/config')}
        className="hidden sm:flex items-center gap-2 px-4 py-2 bg-accent text-slate-950 font-medium rounded-xl hover:bg-accent-hover transition-colors"
      >
        <Settings className="w-4 h-4" />
        <span className="hidden lg:inline">Configurar</span>
      </button>
    </div>
  );

  return (
    <AppLayout title="Notificaciones" subtitle="Centro de notificaciones" headerActions={headerActions}>
      <main className="flex-1 overflow-hidden">
        <div className="h-full flex">
          {/* Sidebar */}
          <aside className="w-72 bg-theme-secondary border-r border-theme flex flex-col hidden lg:flex">
            <div className="p-4 border-b border-theme">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-theme-tertiary" />
                <input
                  type="text"
                  placeholder="Buscar notificaciones..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 bg-theme-tertiary border border-theme rounded-xl text-theme-primary text-sm"
                />
              </div>
            </div>

            <div className="p-4 border-b border-theme">
              <div className="grid grid-cols-2 gap-3">
                <motion.div className="p-3 bg-theme-tertiary rounded-xl">
                  <div className="flex items-center gap-2 mb-1">
                    <Bell className="w-4 h-4 text-slate-400" />
                    <span className="text-xs text-theme-secondary">Total</span>
                  </div>
                  <p className="text-2xl font-bold text-theme-primary">{stats.total}</p>
                </motion.div>
                
                <motion.div className="p-3 bg-amber-500/10 rounded-xl border border-amber-500/20">
                  <div className="flex items-center gap-2 mb-1">
                    <Target className="w-4 h-4 text-amber-400" />
                    <span className="text-xs text-amber-400">Sin leer</span>
                  </div>
                  <p className="text-2xl font-bold text-amber-400">{stats.noLeidas}</p>
                </motion.div>
                
                <motion.div className="p-3 bg-red-500/10 rounded-xl border border-red-500/20">
                  <div className="flex items-center gap-2 mb-1">
                    <Zap className="w-4 h-4 text-red-400" />
                    <span className="text-xs text-red-400">Urgentes</span>
                  </div>
                  <p className="text-2xl font-bold text-red-400">{stats.urgentes}</p>
                </motion.div>
                
                <motion.div className="p-3 bg-emerald-500/10 rounded-xl border border-emerald-500/20">
                  <div className="flex items-center gap-2 mb-1">
                    <Activity className="w-4 h-4 text-emerald-400" />
                    <span className="text-xs text-emerald-400">Esta semana</span>
                  </div>
                  <p className="text-2xl font-bold text-emerald-400">
                    {notificaciones.filter(n => {
                      const date = new Date(n.createdAt);
                      const semanaAtras = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
                      return date >= semanaAtras;
                    }).length}
                  </p>
                </motion.div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-2">
              <div className="space-y-1">
                {CATEGORIES.map((cat) => {
                  const Icon = cat.icon;
                  const isActive = selectedCategory === cat.id;
                  
                  return (
                    <motion.button
                      key={cat.id}
                      whileHover={{ x: 4 }}
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all ${
                        isActive 
                          ? 'bg-accent/20 border border-accent/30' 
                          : 'hover:bg-theme-hover border border-transparent'
                      }`}
                    >
                      <Icon className={`w-4 h-4 ${cat.color}`} />
                      <span className={`flex-1 text-left text-sm font-medium ${
                        isActive ? 'text-accent' : 'text-theme-primary'
                      }`}>
                        {cat.label}
                      </span>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* Lista */}
          <section className="flex-1 flex flex-col min-w-0 bg-theme-primary">
            <div className="lg:hidden p-4 border-b border-theme bg-theme-secondary">
              <div className="relative mb-3">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-theme-tertiary" />
                <input
                  type="text"
                  placeholder="Buscar..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-theme-tertiary border border-theme rounded-xl text-theme-primary text-sm"
                />
              </div>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {CATEGORIES.slice(0, 5).map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap ${
                      selectedCategory === cat.id 
                        ? 'bg-accent text-slate-950' 
                        : 'bg-theme-tertiary text-theme-secondary'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="px-6 py-4 border-b border-theme bg-theme-secondary/50">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-theme-primary">
                    {CATEGORIES.find(c => c.id === selectedCategory)?.label || 'Todas'}
                  </h2>
                  <p className="text-sm text-theme-secondary">
                    {filteredNotifications.length} notificación{filteredNotifications.length !== 1 ? 'es' : ''}
                  </p>
                </div>
                <button 
                  onClick={() => navigate('/comunicaciones/notificaciones/config')}
                  className="lg:hidden p-2 text-theme-secondary hover:text-theme-primary"
                >
                  <Settings className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto">
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="w-6 h-6 animate-spin text-accent" />
                </div>
              ) : filteredNotifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-64 p-8 text-center">
                  <div className="w-20 h-20 bg-theme-secondary rounded-full flex items-center justify-center mb-4">
                    <Bell className="w-10 h-10 text-theme-tertiary" />
                  </div>
                  <h3 className="text-lg font-semibold text-theme-primary mb-2">Sin notificaciones</h3>
                  <p className="text-theme-secondary text-sm">No hay notificaciones en esta categoría</p>
                </div>
              ) : (
                <AnimatePresence>
                  {groupedNotifications.map((group) => (
                    <div key={group.label}>
                      <div className="sticky top-0 px-6 py-2 bg-theme-primary/95 backdrop-blur-sm border-b border-theme z-10">
                        <div className="flex items-center gap-3">
                          <div className="h-px flex-1 bg-theme" />
                          <span className="text-xs font-medium text-theme-tertiary uppercase">
                            {group.label}
                          </span>
                          <div className="h-px flex-1 bg-theme" />
                        </div>
                      </div>

                      <div className="p-3 space-y-2">
                        {group.data.map((notificacion, idx) => {
                          const Icon = TIPO_ICON[notificacion.tipo] || Bell;
                          const isSelected = selectedNotification?.id === notificacion.id;
                          
                          return (
                            <motion.div
                              key={notificacion.id}
                              initial={{ opacity: 0, y: 20 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: idx * 0.05 }}
                              className={`p-4 rounded-xl cursor-pointer transition-all ${
                                isSelected 
                                  ? 'bg-accent/10 border-2 border-accent' 
                                  : notificacion.leido
                                  ? 'bg-theme-card border border-theme'
                                  : 'bg-theme-card border border-accent/30'
                              }`}
                            >
                              <div className="flex items-start gap-4">
                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                                  PRIORIDAD_COLOR[notificacion.prioridad]
                                }`}>
                                  <Icon className="w-6 h-6" />
                                </div>

                                <div className="flex-1 min-w-0">
                                  <div className="flex items-start justify-between gap-2">
                                    <div className="flex-1">
                                      <div className="flex items-center gap-2 mb-1">
                                        <h3 className={`font-semibold ${
                                          notificacion.leido ? 'text-theme-secondary' : 'text-theme-primary'
                                        }`}>
                                          {notificacion.titulo}
                                        </h3>
                                        {!notificacion.leido && (
                                          <span className="w-2 h-2 bg-accent rounded-full" />
                                        )}
                                      </div>
                                      <p className="text-sm text-theme-secondary">{notificacion.mensaje}</p>
                                      
                                      <div className="flex items-center gap-3 mt-2">
                                        <span className="text-xs text-theme-muted">
                                          {new Date(notificacion.createdAt).toLocaleString('es-ES', {
                                            day: 'numeric',
                                            month: 'short',
                                            hour: '2-digit',
                                            minute: '2-digit'
                                          })}
                                        </span>
                                        <span className={`px-2 py-0.5 text-xs rounded-full ${
                                          PRIORIDAD_COLOR[notificacion.prioridad]
                                        }`}>
                                          {notificacion.prioridad}
                                        </span>
                                      </div>
                                    </div>

                                    <div className="flex items-center gap-1">
                                      {!notificacion.leido && (
                                        <button 
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            markAsRead(notificacion.id);
                                          }}
                                          className="p-2 text-theme-muted hover:text-emerald-500 hover:bg-emerald-500/10 rounded-lg"
                                        >
                                          <Check className="w-4 h-4" />
                                        </button>
                                      )}
                                      <button 
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          deleteNotification(notificacion.id);
                                        }}
                                        className="p-2 text-theme-muted hover:text-red-500 hover:bg-red-500/10 rounded-lg"
                                      >
                                        <Trash2 className="w-4 h-4" />
                                      </button>
                                    </div>
                                  </div>
                                  
                                  {notificacion.actionUrl && (
                                    <button
                                      onClick={() => handleActionClick(notificacion)}
                                      className="mt-3 flex items-center gap-2 text-sm text-accent hover:underline"
                                    >
                                      {notificacion.actionText || 'Ver detalle'}
                                      <ArrowRight className="w-4 h-4" />
                                    </button>
                                  )}
                                </div>
                              </div>
                            </motion.div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </AnimatePresence>
              )}
            </div>
          </section>
        </div>
      </main>
    </AppLayout>
  );
}
