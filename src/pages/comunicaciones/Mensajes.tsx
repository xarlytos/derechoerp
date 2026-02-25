import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, Send, Search, Archive, MessageSquare, Bell,
  Volume2, VolumeX, MoreVertical, Loader2, X
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { mensajesService, type Conversacion } from '@/services';
import { useAuth } from '@/hooks/useAuth';
import { useRole } from '@/hooks/useRole';
import { useToast } from '@/hooks/useToast';

type FilterType = 'all' | 'individual' | 'grupo' | 'archivadas';

export default function Mensajes() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { role, roleConfig } = useRole();
  const { showToast } = useToast();
  
  const [conversaciones, setConversaciones] = useState<Conversacion[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<FilterType>('all');
  const [contadores, setContadores] = useState({ total: 0, noLeidos: 0, archivados: 0 });
  const [selectedConversation, setSelectedConversation] = useState<Conversacion | null>(null);
  const [activeModal, setActiveModal] = useState<'archived' | 'options' | null>(null);

  useEffect(() => {
    cargarConversaciones();
    cargarContadores();
  }, [filterType]);

  const cargarConversaciones = async () => {
    try {
      setLoading(true);
      const response = await mensajesService.getConversaciones({
        page: 1,
        limit: 50,
        tipo: filterType === 'all' ? undefined : filterType === 'archivadas' ? undefined : filterType,
        archivadas: filterType === 'archivadas',
        search: searchQuery || undefined,
      });
      setConversaciones(response.data);
    } catch (error) {
      console.error('Error al cargar conversaciones:', error);
      showToast('Error al cargar conversaciones', 'error');
    } finally {
      setLoading(false);
    }
  };

  const cargarContadores = async () => {
    try {
      const response = await mensajesService.getContadores();
      setContadores(response.data);
    } catch (error) {
      console.error('Error al cargar contadores:', error);
    }
  };

  const handleArchivar = async (conversacionId: string, archivar: boolean) => {
    try {
      await mensajesService.archivarConversacion(conversacionId, archivar);
      showToast(archivar ? 'Conversación archivada' : 'Conversación desarchivada', 'success');
      cargarConversaciones();
      setActiveModal(null);
    } catch (error) {
      showToast('Error al archivar conversación', 'error');
    }
  };

  const handleSilenciar = async (conversacionId: string, silenciar: boolean) => {
    try {
      await mensajesService.silenciarConversacion(conversacionId, silenciar);
      showToast(silenciar ? 'Conversación silenciada' : 'Notificaciones activadas', 'success');
      cargarConversaciones();
      setActiveModal(null);
    } catch (error) {
      showToast('Error al silenciar conversación', 'error');
    }
  };

  const getOtherParticipant = (conv: Conversacion) => {
    if (!user) return null;
    return conv.participantes.find(p => p.userId !== user.id)?.usuario;
  };

  const getDisplayName = (conv: Conversacion) => {
    if (conv.titulo) return conv.titulo;
    const other = getOtherParticipant(conv);
    return other ? `${other.nombre} ${other.apellidos || ''}` : 'Conversación';
  };

  const getDisplayAvatar = (conv: Conversacion) => {
    const other = getOtherParticipant(conv);
    if (other) {
      return `${other.nombre[0]}${other.apellidos?.[0] || ''}`.toUpperCase();
    }
    return '?';
  };

  const filteredConversaciones = useMemo(() => {
    if (!searchQuery) return conversaciones;
    return conversaciones.filter(conv => {
      const name = getDisplayName(conv).toLowerCase();
      return name.includes(searchQuery.toLowerCase());
    });
  }, [conversaciones, searchQuery]);

  const headerActions = (
    <div className="flex items-center gap-2">
      <button 
        onClick={() => setFilterType(filterType === 'archivadas' ? 'all' : 'archivadas')}
        className={`hidden sm:flex items-center gap-2 px-4 py-2 font-medium rounded-xl transition-colors border ${
          filterType === 'archivadas'
            ? 'bg-accent text-slate-950 border-accent'
            : 'bg-theme-tertiary text-theme-primary border-theme hover:bg-theme-hover'
        }`}
      >
        <Archive className="w-4 h-4" />
        <span className="hidden lg:inline">{filterType === 'archivadas' ? 'Ver activas' : 'Archivados'}</span>
        {contadores.archivados > 0 && filterType !== 'archivadas' && (
          <span className="ml-1 px-1.5 py-0.5 bg-amber-500 text-slate-950 text-xs rounded-full">
            {contadores.archivados}
          </span>
        )}
      </button>
      <button 
        onClick={() => navigate('/comunicaciones/mensajes/nuevo')}
        className="flex items-center gap-2 px-4 py-2 bg-accent text-slate-950 font-medium rounded-xl hover:bg-accent-hover transition-colors"
      >
        <Plus className="w-4 h-4" />
        <span className="hidden sm:inline">Nuevo</span>
      </button>
    </div>
  );

  return (
    <AppLayout 
      title="Centro de Mensajes"
      subtitle={contadores.noLeidos > 0 ? `${contadores.noLeidos} mensajes sin leer` : 'Sin mensajes nuevos'}
      headerActions={headerActions}
    >
      <div className="flex-1 flex overflow-hidden">
        {/* Lista de conversaciones */}
        <div className="w-full lg:w-96 bg-theme-secondary border-r border-theme flex flex-col">
          <div className="p-4 border-b border-theme">
            <div className="relative">
              <input
                type="text"
                placeholder="Buscar conversaciones..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-theme-tertiary border border-theme rounded-xl text-theme-primary text-sm placeholder:text-theme-tertiary focus:outline-none focus:border-accent transition-colors"
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-theme-tertiary" />
            </div>
            
            <div className="flex gap-2 mt-3">
              {[
                { id: 'all', label: 'Todos' },
                { id: 'individual', label: 'Privados' },
                { id: 'grupo', label: 'Grupos' },
              ].map((filter) => (
                <button
                  key={filter.id}
                  onClick={() => setFilterType(filter.id as FilterType)}
                  className={`px-3 py-1 text-xs font-medium rounded-lg transition-colors ${
                    filterType === filter.id
                      ? 'bg-accent text-slate-950'
                      : 'bg-theme-tertiary text-theme-secondary hover:text-theme-primary'
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-6 h-6 animate-spin text-accent" />
              </div>
            ) : filteredConversaciones.length === 0 ? (
              <div className="p-8 text-center">
                <MessageSquare className="w-12 h-12 text-theme-tertiary mx-auto mb-3" />
                <p className="text-theme-secondary">
                  {searchQuery ? 'No se encontraron conversaciones' : 'No hay conversaciones'}
                </p>
                {!searchQuery && (
                  <button
                    onClick={() => navigate('/comunicaciones/mensajes/nuevo')}
                    className="mt-4 px-4 py-2 bg-accent text-slate-950 rounded-xl text-sm font-medium"
                  >
                    Iniciar conversación
                  </button>
                )}
              </div>
            ) : (
              <AnimatePresence>
                {filteredConversaciones.map((conv) => (
                  <motion.div
                    key={conv.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => navigate(`/comunicaciones/mensajes/${conv.id}`)}
                    className="w-full p-4 flex items-start gap-3 hover:bg-theme-hover transition-colors border-b border-theme cursor-pointer group"
                  >
                    <div className="relative">
                      <div className="w-12 h-12 bg-gradient-to-br from-theme-tertiary to-theme-hover rounded-full flex items-center justify-center text-sm font-bold text-theme-primary border border-theme"
                      >
                        {getDisplayAvatar(conv)}
                      </div>
                      {conv.participantes.some(p => p.userId !== user?.id && !p.leido) && (
                        <div className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full border-2 border-theme-secondary" />
                      )}
                    </div>
                    
                    <div className="flex-1 min-w-0 text-left">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-medium text-theme-primary truncate">
                          {getDisplayName(conv)}
                        </h4>
                        <span className="text-xs text-theme-tertiary">
                          {new Date(conv.updatedAt).toLocaleDateString('es-ES', {
                            day: 'numeric',
                            month: 'short'
                          })}
                        </span>
                      </div>
                      
                      <p className="text-xs text-theme-secondary truncate mt-0.5">
                        {conv._count.mensajes} mensajes
                      </p>
                      
                      {conv.noLeidos > 0 && (
                        <span className="inline-flex items-center justify-center w-5 h-5 bg-accent text-slate-950 text-xs font-bold rounded-full mt-1"
                        >
                          {conv.noLeidos}
                        </span>
                      )}
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedConversation(conv);
                        setActiveModal('options');
                      }}
                      className="opacity-0 group-hover:opacity-100 p-1 text-theme-tertiary hover:text-theme-primary transition-opacity"
                    >
                      <MoreVertical className="w-4 h-4" />
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>
            )}
          </div>
        </div>

        {/* Área vacía en desktop */}
        <div className="hidden lg:flex flex-1 items-center justify-center bg-theme-primary">
          <div className="text-center">
            <div className="w-24 h-24 mx-auto mb-6 bg-theme-tertiary rounded-full flex items-center justify-center">
              <MessageSquare className="w-12 h-12 text-theme-tertiary" />
            </div>
            <h3 className="text-xl font-semibold text-theme-primary mb-2">Tus mensajes</h3>
            <p className="text-theme-secondary max-w-sm">
              Selecciona una conversación para ver los mensajes o crea una nueva.
            </p>
            <button
              onClick={() => navigate('/comunicaciones/mensajes/nuevo')}
              className="mt-6 px-6 py-2 bg-accent text-slate-950 rounded-xl font-medium hover:bg-accent-hover transition-colors"
            >
              Nueva conversación
            </button>
          </div>
        </div>
      </div>

      {/* Modal de opciones */}
      <AnimatePresence>
        {activeModal === 'options' && selectedConversation && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setActiveModal(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-theme-secondary border border-theme rounded-2xl p-6 w-full max-w-sm"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-theme-primary">Opciones</h3>
                <button onClick={() => setActiveModal(null)} className="p-1 text-theme-tertiary hover:text-theme-primary"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-2">
                <button 
                  onClick={() => handleArchivar(selectedConversation.id, !selectedConversation.miParticipacion?.archivado)}
                  className="w-full p-3 flex items-center gap-3 text-left hover:bg-theme-hover rounded-xl transition-colors"
                >
                  <Archive className="w-5 h-5 text-accent" />
                  <span className="text-theme-secondary">
                    {selectedConversation.miParticipacion?.archivado ? 'Desarchivar' : 'Archivar'} conversación
                  </span>
                </button>
                
                <button 
                  onClick={() => handleSilenciar(selectedConversation.id, !selectedConversation.miParticipacion?.silenciado)}
                  className="w-full p-3 flex items-center gap-3 text-left hover:bg-theme-hover rounded-xl transition-colors"
                >
                  {selectedConversation.miParticipacion?.silenciado ? (
                    <>
                      <Volume2 className="w-5 h-5 text-emerald-400" />
                      <span className="text-theme-secondary">Activar notificaciones</span>
                    </>
                  ) : (
                    <>
                      <VolumeX className="w-5 h-5 text-theme-tertiary" />
                      <span className="text-theme-secondary">Silenciar</span>
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </AppLayout>
  );
}
