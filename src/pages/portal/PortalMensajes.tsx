import { useState, useMemo, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MessageSquare, Send, Paperclip, Smile, Search, X,
  ChevronLeft, Check, CheckCheck, Clock, MoreVertical,
  Phone, Mail, User, ArrowLeft, Download, FileText,
  Image as ImageIcon, AlertCircle
} from 'lucide-react';
import type { PortalMensaje } from '@/services/portalService';

interface PortalMensajesProps {
  mensajes: PortalMensaje[];
  isLoading?: boolean;
  onRefresh?: () => void;
  onSendMessage?: (content: string, attachments?: string[]) => Promise<void>;
  canSendMessages?: boolean;
}

const getMessageTime = (date: string) => {
  return new Date(date).toLocaleTimeString('es-ES', { 
    hour: '2-digit', 
    minute: '2-digit' 
  });
};

const getMessageDate = (date: string) => {
  const messageDate = new Date(date);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  
  if (messageDate.toDateString() === today.toDateString()) {
    return 'Hoy';
  } else if (messageDate.toDateString() === yesterday.toDateString()) {
    return 'Ayer';
  } else {
    return messageDate.toLocaleDateString('es-ES', { 
      day: 'numeric', 
      month: 'long' 
    });
  }
};

const groupMessagesByDate = (messages: PortalMensaje[]) => {
  const groups: { [key: string]: PortalMensaje[] } = {};
  
  messages.forEach(msg => {
    const date = getMessageDate(msg.createdAt);
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(msg);
  });
  
  return groups;
};

export default function PortalMensajes({
  mensajes,
  isLoading = false,
  onRefresh,
  onSendMessage,
  canSendMessages = true
}: PortalMensajesProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [messageText, setMessageText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Obtener conversaciones únicas
  const conversations = useMemo(() => {
    const convMap = new Map<string, { 
      id: string; 
      title?: string; 
      lastMessage: PortalMensaje; 
      unread: number;
      messages: PortalMensaje[];
    }>();
    
    mensajes.forEach(msg => {
      const convId = msg.conversacionId;
      if (!convMap.has(convId)) {
        convMap.set(convId, {
          id: convId,
          title: msg.conversacion?.titulo,
          lastMessage: msg,
          unread: msg.conversacion?.leido === false ? 1 : 0,
          messages: [msg]
        });
      } else {
        const conv = convMap.get(convId)!;
        conv.messages.push(msg);
        if (new Date(msg.createdAt) > new Date(conv.lastMessage.createdAt)) {
          conv.lastMessage = msg;
        }
        if (!msg.conversacion?.leido) {
          conv.unread++;
        }
      }
    });
    
    return Array.from(convMap.values()).sort((a, b) => 
      new Date(b.lastMessage.createdAt).getTime() - new Date(a.lastMessage.createdAt).getTime()
    );
  }, [mensajes]);

  const filteredConversations = useMemo(() => {
    if (!searchQuery) return conversations;
    return conversations.filter(conv => 
      conv.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      conv.lastMessage.contenido.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [conversations, searchQuery]);

  const currentConversation = useMemo(() => {
    if (!selectedConversation) return null;
    return conversations.find(c => c.id === selectedConversation);
  }, [selectedConversation, conversations]);

  const currentMessages = useMemo(() => {
    if (!currentConversation) return [];
    return currentConversation.messages.sort((a, b) => 
      new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );
  }, [currentConversation]);

  // Scroll al final de los mensajes
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [currentMessages]);

  const handleSendMessage = async () => {
    if (!messageText.trim() || !onSendMessage || isSending) return;
    
    setIsSending(true);
    try {
      await onSendMessage(messageText.trim());
      setMessageText('');
    } catch (error) {
      console.error('Error al enviar mensaje:', error);
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Vista de conversación seleccionada
  if (selectedConversation && currentConversation) {
    const groupedMessages = groupMessagesByDate(currentMessages);
    
    return (
      <div className="h-full flex flex-col">
        {/* Header de conversación */}
        <div className="flex items-center justify-between p-4 border-b border-theme bg-theme-secondary/60">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSelectedConversation(null)}
              className="p-2 text-theme-secondary hover:text-theme-primary transition-colors lg:hidden"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            
            <div className="w-10 h-10 bg-accent/10 rounded-full flex items-center justify-center">
              <User className="w-5 h-5 text-accent" />
            </div>
            
            <div>
              <h3 className="font-semibold text-theme-primary">
                {currentConversation.title || 'Conversación'}
              </h3>
              <p className="text-xs text-theme-muted">
                {currentMessages.length} mensaje{currentMessages.length !== 1 ? 's' : ''}
              </p>
            </div>
          </div>
          
          <button className="p-2 text-theme-secondary hover:text-theme-primary transition-colors">
            <MoreVertical className="w-5 h-5" />
          </button>
        </div>

        {/* Área de mensajes */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          {Object.entries(groupedMessages).map(([date, messages]) => (
            <div key={date} className="space-y-4">
              <div className="flex items-center justify-center">
                <span className="px-3 py-1 bg-theme-tertiary/50 text-theme-muted text-xs rounded-full">
                  {date}
                </span>
              </div>
              
              {messages.map((msg, index) => {
                const isClient = msg.autor?.rol === 'CLIENTE';
                const isFirstInGroup = index === 0 || 
                  messages[index - 1].autorId !== msg.autorId;
                
                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex ${isClient ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`flex gap-2 max-w-[80%] ${isClient ? 'flex-row-reverse' : ''}`}>
                      {isFirstInGroup && (
                        <div className="w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center flex-shrink-0">
                          <span className="text-xs font-medium text-accent">
                            {msg.autor?.nombre?.charAt(0) || '?'}
                          </span>
                        </div>
                      )}
                      
                      <div className={`px-4 py-2 rounded-2xl ${
                        isClient 
                          ? 'bg-accent text-white rounded-tr-sm' 
                          : 'bg-theme-tertiary/60 text-theme-primary rounded-tl-sm'
                      }`}
                      >
                        <p className="text-sm whitespace-pre-wrap">{msg.contenido}</p>
                        
                        {msg.adjuntos && msg.adjuntos.length > 0 && (
                          <div className="mt-2 space-y-1">
                            {msg.adjuntos.map((adj, i) => (
                              <div 
                                key={i}
                                className={`flex items-center gap-2 p-2 rounded-lg ${
                                  isClient ? 'bg-white/10' : 'bg-theme-secondary/50'
                                }`}
                              >
                                <FileText className="w-4 h-4 opacity-70" />
                                <span className="text-xs truncate">{adj}</span>
                              </div>
                            ))}
                          </div>
                        )}
                        
                        <div className={`flex items-center gap-1 mt-1 text-xs ${
                          isClient ? 'text-white/70' : 'text-theme-muted'
                        }`}
                        >
                          <span>{getMessageTime(msg.createdAt)}</span>
                          {isClient && (
                            <CheckCheck className="w-3 h-3" />
                          )}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Input de mensaje */}
        {canSendMessages ? (
          <div className="p-4 border-t border-theme bg-theme-secondary/60">
            <div className="flex items-end gap-2">
              <button className="p-3 text-theme-secondary hover:text-theme-primary transition-colors">
                <Paperclip className="w-5 h-5" />
              </button>
              
              <div className="flex-1 relative">
                <textarea
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Escribe un mensaje..."
                  rows={1}
                  className="w-full px-4 py-3 bg-theme-tertiary/30 border border-theme rounded-xl text-theme-primary placeholder:text-theme-muted resize-none focus:outline-none focus:border-accent min-h-[44px] max-h-[120px]"
                  style={{ height: 'auto' }}
                />
              </div>
              
              <button 
                onClick={handleSendMessage}
                disabled={!messageText.trim() || isSending}
                className="p-3 bg-accent text-white rounded-xl hover:bg-accent-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send className={`w-5 h-5 ${isSending ? 'animate-pulse' : ''}`} />
              </button>
            </div>
          </div>
        ) : (
          <div className="p-4 border-t border-theme bg-theme-secondary/60 text-center">
            <p className="text-sm text-theme-muted">No tienes permisos para enviar mensajes</p>
          </div>
        )}
      </div>
    );
  }

  // Vista de lista de conversaciones
  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-theme bg-theme-secondary/60">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold text-theme-primary">Mensajes</h2>
            <p className="text-sm text-theme-secondary">
              {conversations.length} conversación{conversations.length !== 1 ? 'es' : ''}
            </p>
          </div>
          
          {onRefresh && (
            <button
              onClick={onRefresh}
              disabled={isLoading}
              className="px-4 py-2 bg-theme-secondary text-theme-primary rounded-xl hover:bg-theme-tertiary transition-colors disabled:opacity-50"
            >
              {isLoading ? 'Actualizando...' : 'Actualizar'}
            </button>
          )}
        </div>

        {/* Búsqueda */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-theme-muted" />
          <input
            type="text"
            placeholder="Buscar conversaciones..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-10 py-3 bg-theme-tertiary/30 border border-theme rounded-xl text-theme-primary placeholder:text-theme-muted focus:outline-none focus:border-accent"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-theme-muted hover:text-theme-primary"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Lista de conversaciones */}
      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-full">
            <div className="w-12 h-12 border-4 border-accent/20 border-t-accent rounded-full animate-spin mb-4" />
            <p className="text-theme-secondary">Cargando mensajes...</p>
          </div>
        ) : filteredConversations.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full p-8 text-center">
            <MessageSquare className="w-16 h-16 text-theme-muted mb-4" />
            <p className="text-theme-secondary">
              {searchQuery 
                ? 'No se encontraron conversaciones' 
                : 'No tienes mensajes'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-theme">
            {filteredConversations.map((conv) => (
              <motion.div
                key={conv.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                whileHover={{ backgroundColor: 'rgba(255,255,255,0.03)' }}
                className="p-4 cursor-pointer transition-colors"
                onClick={() => setSelectedConversation(conv.id)}
              >
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center">
                      <span className="text-lg font-medium text-accent">
                        {conv.title?.charAt(0) || 'C'}
                      </span>
                    </div>
                    
                    {conv.unread > 0 && (
                      <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                        {conv.unread}
                      </span>
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className={`truncate ${conv.unread > 0 ? 'font-semibold text-theme-primary' : 'text-theme-primary'}`}>
                        {conv.title || 'Conversación'}
                      </h3>
                      <span className="text-xs text-theme-muted">
                        {getMessageTime(conv.lastMessage.createdAt)}
                      </span>
                    </div>
                    
                    <p className={`text-sm truncate ${conv.unread > 0 ? 'text-theme-primary font-medium' : 'text-theme-secondary'}`}>
                      {conv.lastMessage.contenido}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export { PortalMensajes };
export type { PortalMensajesProps };
