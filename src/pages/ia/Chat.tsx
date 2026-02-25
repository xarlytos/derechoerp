// M11 - IA Legal: Chat
// Copiloto AI para asistencia legal - CONECTADO AL BACKEND

import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  MessageSquare, Send, Bot, User, Copy, ThumbsUp, ThumbsDown,
  Sparkles, Clock, FileText, Search, Plus, Trash2, BookOpen, History
} from 'lucide-react';
import { useToast } from '@/components/ui/Toast';
import { AppLayout } from '@/components/layout/AppLayout';
import { iaService, type MensajeChat, type Conversacion } from '@/services/iaService';

// Tipos
interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  sources?: string[];
}

export default function IAChat() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    { 
      id: '1', 
      role: 'assistant', 
      content: '¡Hola! Soy tu asistente legal de IA. Estoy aquí para ayudarte con:\n\n• Análisis de contratos y documentos\n• Búsqueda de jurisprudencia\n• Redacción de escritos\n• Consulta de legislación\n• Estrategia procesal\n\n¿En qué puedo ayudarte hoy?', 
      timestamp: new Date(),
      sources: ['Sistema Legal IA']
    }
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const [conversations, setConversations] = useState<Conversacion[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Cargar historial de conversaciones al montar
  useEffect(() => {
    cargarConversaciones();
  }, []);

  const cargarConversaciones = async () => {
    try {
      const data = await iaService.obtenerConversaciones();
      setConversations(data);
    } catch (error) {
      console.error('Error cargando conversaciones:', error);
    } finally {
      setIsLoadingHistory(false);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    try {
      // Llamar al servicio real de IA
      const respuesta = await iaService.enviarMensaje(input, conversationId || undefined);
      
      const assistantMessage: Message = {
        id: respuesta.mensaje.id,
        role: respuesta.mensaje.role,
        content: respuesta.mensaje.content,
        timestamp: new Date(respuesta.mensaje.timestamp),
        sources: respuesta.mensaje.sources
      };

      setMessages(prev => [...prev, assistantMessage]);
      
      // Guardar el ID de conversación
      if (!conversationId) {
        setConversationId(respuesta.conversationId);
        // Recargar historial para incluir la nueva conversación
        cargarConversaciones();
      }
    } catch (error) {
      showToast({
        type: 'error',
        title: 'Error',
        message: 'No se pudo obtener respuesta del asistente. Intenta de nuevo.',
      });
      
      // Mensaje de error al usuario
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'Lo siento, ha ocurrido un error al procesar tu consulta. Por favor, intenta de nuevo en unos momentos.',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  const newConversation = async () => {
    setMessages([{ 
      id: '1', 
      role: 'assistant', 
      content: '¡Hola! Soy tu asistente legal de IA. Estoy aquí para ayudarte con:\n\n• Análisis de contratos y documentos\n• Búsqueda de jurisprudencia\n• Redacción de escritos\n• Consulta de legislación\n• Estrategia procesal\n\n¿En qué puedo ayudarte hoy?', 
      timestamp: new Date(),
      sources: ['Sistema Legal IA']
    }]);
    setSelectedConversation(null);
    setConversationId(null);
  };

  const cargarConversacion = async (id: string) => {
    try {
      const conversacion = await iaService.obtenerConversacion(id);
      setMessages(conversacion.mensajes.map(m => ({
        ...m,
        timestamp: new Date(m.timestamp)
      })));
      setSelectedConversation(id);
      setConversationId(id);
    } catch (error) {
      showToast({
        type: 'error',
        title: 'Error',
        message: 'No se pudo cargar la conversación',
      });
    }
  };

  return (
    <AppLayout title="Chat IA" subtitle="Copiloto AI para asistencia legal">
    <div className="flex h-[calc(100vh-120px)]">
      {/* Sidebar - Historial */}
      <div className="w-64 border-r border-theme bg-theme-card p-4 hidden md:block">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-theme-primary">Conversaciones</h3>
          <div className="flex gap-1">
            <button
              onClick={() => navigate('/ia/chat/historial')}
              className="p-1.5 text-theme-muted hover:text-accent hover:bg-accent/10 rounded-lg"
              title="Ver historial completo"
            >
              <History className="w-4 h-4" />
            </button>
            <button
              onClick={() => navigate('/ia/chat/nueva')}
              className="p-1.5 text-accent hover:bg-accent/10 rounded-lg"
              title="Nueva conversación"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="space-y-2">
          {isLoadingHistory ? (
            <div className="space-y-2">
              {[1, 2, 3].map(i => (
                <div key={i} className="p-3 rounded-xl bg-theme-tertiary animate-pulse">
                  <div className="h-4 bg-theme-card rounded w-3/4 mb-2"></div>
                  <div className="h-3 bg-theme-card rounded w-1/2"></div>
                </div>
              ))}
            </div>
          ) : conversations.length > 0 ? (
            conversations.slice(0, 5).map(conv => (
              <button
                key={conv.id}
                onClick={() => cargarConversacion(conv.id)}
                className={`w-full text-left p-3 rounded-xl transition-colors ${
                  selectedConversation === conv.id
                    ? 'bg-accent/10 text-accent'
                    : 'hover:bg-theme-tertiary text-theme-secondary'
                }`}
              >
                <p className="font-medium text-sm truncate">{conv.title}</p>
                <p className="text-xs text-theme-muted mt-1">
                  {new Date(conv.updatedAt).toLocaleDateString('es-ES')}
                </p>
              </button>
            ))
          ) : (
            <p className="text-sm text-theme-muted text-center py-4">
              No hay conversaciones previas
            </p>
          )}
        </div>

        {conversations.length > 5 && (
          <button
            onClick={() => navigate('/ia/chat/historial')}
            className="w-full mt-4 py-2 text-sm text-accent hover:bg-accent/10 rounded-xl transition-colors"
          >
            Ver todas ({conversations.length})
          </button>
        )}
      </div>

      {/* Chat principal */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-theme flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-accent to-purple-500 rounded-xl flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="font-semibold text-theme-primary">Copiloto Legal IA</h2>
              <p className="text-xs text-theme-muted">Asistente jurídico con RAG</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1 text-xs text-emerald-400">
              <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
              Disponible
            </span>
          </div>
        </div>

        {/* Mensajes */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                msg.role === 'user' ? 'bg-blue-500' : 'bg-gradient-to-br from-accent to-purple-500'
              }`}>
                {msg.role === 'user' ? (
                  <User className="w-4 h-4 text-white" />
                ) : (
                  <Bot className="w-4 h-4 text-white" />
                )}
              </div>

              <div className={`max-w-[70%] ${msg.role === 'user' ? 'text-right' : ''}`}>
                <div className={`p-4 rounded-2xl ${
                  msg.role === 'user' 
                    ? 'bg-blue-500/20 text-theme-primary' 
                    : 'bg-theme-card border border-theme text-theme-primary'
                }`}>
                  <p className="whitespace-pre-line text-sm">{msg.content}</p>
                </div>

                {msg.role === 'assistant' && (
                  <div className="flex items-center gap-2 mt-2">
                    {msg.sources && (
                      <div className="flex items-center gap-1 text-xs text-theme-muted">
                        <BookOpen className="w-3 h-3" />
                        {msg.sources.join(', ')}
                      </div>
                    )}
                    <div className="flex gap-1 ml-auto">
                      <button className="p-1 text-theme-muted hover:text-theme-primary hover:bg-theme-tertiary rounded">
                        <Copy className="w-3 h-3" />
                      </button>
                      <button className="p-1 text-theme-muted hover:text-emerald-400 hover:bg-emerald-500/10 rounded">
                        <ThumbsUp className="w-3 h-3" />
                      </button>
                      <button className="p-1 text-theme-muted hover:text-red-400 hover:bg-red-500/10 rounded">
                        <ThumbsDown className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                )}

                <p className="text-xs text-theme-muted mt-1">
                  <Clock className="w-3 h-3 inline mr-1" />
                  {msg.timestamp.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </motion.div>
          ))}

          {isTyping && (
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-accent to-purple-500 flex items-center justify-center">
                <Bot className="w-4 h-4 text-white" />
              </div>
              <div className="bg-theme-card border border-theme rounded-2xl p-4">
                <div className="flex gap-1">
                  <span className="w-2 h-2 bg-theme-muted rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-2 h-2 bg-theme-muted rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-2 h-2 bg-theme-muted rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-4 border-t border-theme">
          <div className="flex gap-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
              placeholder="Escribe tu pregunta legal..."
              className="flex-1 px-4 py-3 bg-theme-card border border-theme rounded-xl text-theme-primary placeholder-theme-muted focus:outline-none focus:border-accent"
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || isTyping}
              className="px-4 py-3 bg-accent text-white font-medium rounded-xl hover:bg-accent-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
          <p className="text-xs text-theme-muted mt-2 text-center">
            ⚠️ Esta IA es una herramienta de asistencia. Verifica siempre la información con fuentes legales oficiales.
          </p>
        </div>
      </div>
    </div>
    </AppLayout>
  );
}
