import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Send, Paperclip, Smile, Phone, Video, MoreVertical, 
  CheckCheck, ArrowLeft, Archive, Volume2, VolumeX, Trash2, 
  File, Image, Calendar, X, Loader2
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { mensajesService, type Conversacion, type Mensaje } from '@/services';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';

export default function Conversacion() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();
  
  const [conversacion, setConversacion] = useState<Conversacion | null>(null);
  const [mensajes, setMensajes] = useState<Mensaje[]>([]);
  const [messageText, setMessageText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [activeModal, setActiveModal] = useState<string | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (id) {
      cargarConversacion();
      cargarMensajes();
    }
  }, [id]);

  useEffect(() => {
    scrollToBottom();
  }, [mensajes]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const cargarConversacion = async () => {
    try {
      const response = await mensajesService.getConversacionById(id!);
      setConversacion(response.data);
      
      // Marcar como leída
      await mensajesService.marcarComoLeida(id!);
    } catch (error) {
      console.error('Error al cargar conversación:', error);
      showToast('Error al cargar la conversación', 'error');
    }
  };

  const cargarMensajes = async () => {
    try {
      const response = await mensajesService.getMensajes(id!);
      setMensajes(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error al cargar mensajes:', error);
      setLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!messageText.trim() || sending) return;
    
    setSending(true);
    try {
      const response = await mensajesService.enviarMensaje(id!, {
        contenido: messageText,
        tipo: 'texto',
      });
      
      setMensajes(prev => [...prev, response.data]);
      setMessageText('');
    } catch (error) {
      console.error('Error al enviar mensaje:', error);
      showToast('Error al enviar el mensaje', 'error');
    } finally {
      setSending(false);
    }
  };

  const handleArchivar = async () => {
    try {
      const archivar = !conversacion?.miParticipacion?.archivado;
      await mensajesService.archivarConversacion(id!, archivar);
      showToast(archivar ? 'Conversación archivada' : 'Conversación desarchivada', 'success');
      setActiveModal(null);
      cargarConversacion();
    } catch (error) {
      showToast('Error al archivar conversación', 'error');
    }
  };

  const handleSilenciar = async () => {
    try {
      const silenciar = !conversacion?.miParticipacion?.silenciado;
      await mensajesService.silenciarConversacion(id!, silenciar);
      showToast(silenciar ? 'Conversación silenciada' : 'Notificaciones activadas', 'success');
      setActiveModal(null);
      cargarConversacion();
    } catch (error) {
      showToast('Error al silenciar conversación', 'error');
    }
  };

  const insertEmoji = (emoji: string) => {
    setMessageText(prev => prev + emoji);
    setShowEmojiPicker(false);
  };

  const getOtherParticipant = () => {
    if (!conversacion || !user) return null;
    return conversacion.participantes.find(p => p.userId !== user.id)?.usuario;
  };

  const otherParticipant = getOtherParticipant();

  if (loading) {
    return (
      <AppLayout title="Conversación" subtitle="Cargando...">
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-accent" />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout 
      title={conversacion?.titulo || otherParticipant?.nombre || 'Conversación'}
      subtitle={conversacion?.tipo === 'individual' ? 'Chat privado' : 'Chat grupal'}
      headerActions={
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setActiveModal('options')}
            className="p-2 text-theme-secondary hover:text-theme-primary hover:bg-theme-hover rounded-lg transition-colors"
          >
            <MoreVertical className="w-5 h-5" />
          </button>
        </div>
      }
    >
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header de conversación */}
        <div className="h-16 bg-theme-secondary border-b border-theme flex items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => navigate('/comunicaciones/mensajes')}
              className="p-2 text-theme-secondary hover:text-theme-primary hover:bg-theme-hover rounded-lg transition-colors lg:hidden"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="relative">
              <div className="w-10 h-10 bg-gradient-to-br from-theme-tertiary to-theme-hover rounded-full flex items-center justify-center text-sm font-bold text-theme-primary border border-theme">
                {otherParticipant?.nombre?.substring(0, 2).toUpperCase() || '?'}
              </div>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-theme-primary">
                {conversacion?.titulo || otherParticipant?.nombre || 'Conversación'}
              </h3>
              <p className="text-xs text-theme-secondary">
                {conversacion?.participantes.length} participantes
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button className="p-2 text-theme-tertiary hover:text-theme-primary hover:bg-theme-hover rounded-lg transition-colors">
              <Phone className="w-5 h-5" />
            </button>
            <button className="p-2 text-theme-tertiary hover:text-theme-primary hover:bg-theme-hover rounded-lg transition-colors">
              <Video className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Área de mensajes */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-theme-primary">
          {mensajes.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-theme-secondary">
              <div className="w-16 h-16 bg-theme-tertiary rounded-full flex items-center justify-center mb-4">
                <Send className="w-8 h-8" />
              </div>
              <p>No hay mensajes aún</p>
              <p className="text-sm text-theme-tertiary">Envía el primer mensaje</p>
            </div>
          ) : (
            mensajes.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.autorId === user?.id ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[70%] px-4 py-3 rounded-2xl ${
                    msg.autorId === user?.id
                      ? 'bg-accent text-slate-950 rounded-br-md'
                      : 'bg-theme-tertiary text-theme-primary rounded-bl-md'
                  }`}
                >
                  {msg.autorId !== user?.id && (
                    <p className={`text-xs font-medium mb-1 ${
                      msg.autorId === user?.id ? 'text-slate-700' : 'text-theme-secondary'
                    }`}>
                      {msg.autor.nombre} {msg.autor.apellidos}
                    </p>
                  )}
                  <p className="text-sm">{msg.contenido}</p>
                  {msg.adjuntos && msg.adjuntos.length > 0 && (
                    <div className="mt-2 space-y-1">
                      {msg.adjuntos.map((att, idx) => (
                        <div 
                          key={idx} 
                          className={`flex items-center gap-2 p-2 rounded-lg ${
                            msg.autorId === user?.id ? 'bg-accent-hover' : 'bg-theme-hover'
                          }`}
                        >
                          <File className="w-4 h-4" />
                          <span className="text-xs truncate flex-1">{att}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className={`flex items-center gap-1 mt-1 ${
                    msg.autorId === user?.id ? 'justify-end' : ''
                  }`}>
                    <span className={`text-xs ${
                      msg.autorId === user?.id ? 'text-slate-700' : 'text-theme-tertiary'
                    }`}>
                      {new Date(msg.createdAt).toLocaleTimeString('es-ES', { 
                        hour: '2-digit', 
                        minute: '2-digit' 
                      })}
                    </span>
                    {msg.autorId === user?.id && (
                      <CheckCheck className="w-3 h-3 text-slate-700" />
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input de mensaje */}
        <div className="p-4 bg-theme-secondary border-t border-theme">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="p-2 text-theme-tertiary hover:text-theme-primary hover:bg-theme-hover rounded-lg transition-colors"
            >
              <Paperclip className="w-5 h-5" />
            </button>
            <input
              type="text"
              placeholder="Escribe un mensaje..."
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
              className="flex-1 px-4 py-2.5 bg-theme-tertiary border border-theme rounded-xl text-theme-primary placeholder:text-theme-tertiary focus:outline-none focus:border-accent transition-colors"
            />
            <button 
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
              className="p-2 text-theme-tertiary hover:text-theme-primary hover:bg-theme-hover rounded-lg transition-colors"
            >
              <Smile className="w-5 h-5" />
            </button>
            <button
              onClick={handleSendMessage}
              disabled={!messageText.trim() || sending}
              className="p-2.5 bg-accent text-slate-950 rounded-xl hover:bg-accent-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {sending ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Send className="w-5 h-5" />
              )}
            </button>
          </div>

          {/* Emoji picker */}
          <AnimatePresence>
            {showEmojiPicker && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="absolute bottom-20 right-4 bg-theme-secondary border border-theme rounded-xl p-4 shadow-xl z-10"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-theme-secondary">Emojis</span>
                  <button 
                    onClick={() => setShowEmojiPicker(false)}
                    className="p-1 hover:bg-theme-hover rounded"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid grid-cols-8 gap-1">
                  {['😀', '😂', '🥰', '😎', '🤔', '👍', '👎', '👏', 
                    '🙏', '💪', '🎉', '🔥', '❤️', '💯', '✅', '⚠️',
                    '❌', '❓', '📎', '📅', '⏰', '✉️', '📞', '💼'].map((emoji) => (
                    <button
                      key={emoji}
                      onClick={() => insertEmoji(emoji)}
                      className="p-1.5 text-lg hover:bg-theme-hover rounded transition-colors"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Modal de opciones */}
      <AnimatePresence>
        {activeModal === 'options' && (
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
                <button onClick={() => setActiveModal(null)} className="p-1 text-theme-tertiary hover:text-theme-primary">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-2">
                <button 
                  onClick={handleArchivar}
                  className="w-full p-3 flex items-center gap-3 text-left hover:bg-theme-hover rounded-xl transition-colors"
                >
                  <Archive className="w-5 h-5 text-accent" />
                  <span className="text-theme-secondary">
                    {conversacion?.miParticipacion?.archivado ? 'Desarchivar' : 'Archivar'} conversación
                  </span>
                </button>
                <button 
                  onClick={handleSilenciar}
                  className="w-full p-3 flex items-center gap-3 text-left hover:bg-theme-hover rounded-xl transition-colors"
                >
                  {conversacion?.miParticipacion?.silenciado ? (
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

      <input
        ref={fileInputRef}
        type="file"
        multiple
        className="hidden"
        onChange={(e) => {
          // TODO: Implementar subida de archivos
          console.log('Archivos seleccionados:', e.target.files);
        }}
      />
    </AppLayout>
  );
}
