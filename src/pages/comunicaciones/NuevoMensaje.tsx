import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Search, Users, X, Check, ChevronRight, Loader2, ArrowLeft
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { mensajesService } from '@/services';
import { authService } from '@/services/authService';
import { useToast } from '@/hooks/useToast';

interface Usuario {
  id: string;
  nombre: string;
  apellidos?: string;
  email: string;
  avatar?: string;
  role?: string;
}

export default function NuevoMensaje() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  
  const [step, setStep] = useState<1 | 2>(1);
  const [tipo, setTipo] = useState<'individual' | 'grupo'>('individual');
  const [tituloGrupo, setTituloGrupo] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUsers, setSelectedUsers] = useState<Usuario[]>([]);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingUsers, setLoadingUsers] = useState(true);

  useEffect(() => {
    cargarUsuarios();
  }, []);

  const cargarUsuarios = async () => {
    try {
      // Obtener usuarios desde el servicio de autenticación o un endpoint dedicado
      // Por ahora usamos datos mock hasta tener el endpoint
      const mockUsers: Usuario[] = [
        { id: '1', nombre: 'Carlos', apellidos: 'Martínez', email: 'carlos@bufete.com', role: 'abogado' },
        { id: '2', nombre: 'Ana', apellidos: 'García', email: 'ana@bufete.com', role: 'abogado' },
        { id: '3', nombre: 'Laura', apellidos: 'Soto', email: 'laura@bufete.com', role: 'paralegal' },
        { id: '4', nombre: 'Pedro', apellidos: 'Rodríguez', email: 'pedro@bufete.com', role: 'abogado' },
        { id: '5', nombre: 'María', apellidos: 'López', email: 'maria@bufete.com', role: 'secretario' },
      ];
      
      // Filtrar el usuario actual
      const currentUser = authService.getCurrentUser();
      const filteredUsers = mockUsers.filter(u => u.id !== currentUser?.id);
      
      setUsuarios(filteredUsers);
    } catch (error) {
      console.error('Error al cargar usuarios:', error);
      showToast('Error al cargar usuarios', 'error');
    } finally {
      setLoadingUsers(false);
    }
  };

  const toggleUserSelection = (user: Usuario) => {
    if (tipo === 'individual') {
      setSelectedUsers([user]);
    } else {
      setSelectedUsers(prev => {
        const exists = prev.find(u => u.id === user.id);
        if (exists) {
          return prev.filter(u => u.id !== user.id);
        }
        return [...prev, user];
      });
    }
  };

  const handleNext = () => {
    if (selectedUsers.length === 0) {
      showToast('Selecciona al menos un destinatario', 'error');
      return;
    }
    
    if (tipo === 'grupo' && !tituloGrupo.trim()) {
      showToast('Ingresa un nombre para el grupo', 'error');
      return;
    }
    
    setStep(2);
  };

  const handleCreate = async () => {
    if (selectedUsers.length === 0) return;
    
    setLoading(true);
    try {
      const response = await mensajesService.createConversacion({
        tipo,
        titulo: tipo === 'grupo' ? tituloGrupo : undefined,
        participantes: selectedUsers.map(u => u.id),
      });
      
      showToast('Conversación creada correctamente', 'success');
      navigate(`/comunicaciones/mensajes/${response.data.id}`);
    } catch (error) {
      console.error('Error al crear conversación:', error);
      showToast('Error al crear la conversación', 'error');
      setLoading(false);
    }
  };

  const filteredUsers = usuarios.filter(user => 
    user.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.apellidos?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <AppLayout title="Nuevo Mensaje" subtitle="Crear nueva conversación">
      <div className="max-w-2xl mx-auto p-6">
        {step === 1 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Selector de tipo */}
            <div className="bg-theme-secondary border border-theme rounded-2xl p-6">
              <h3 className="text-lg font-semibold text-theme-primary mb-4">Tipo de conversación</h3>
              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() => {
                    setTipo('individual');
                    setSelectedUsers([]);
                  }}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    tipo === 'individual'
                      ? 'border-accent bg-accent/10'
                      : 'border-theme hover:border-accent/50'
                  }`}
                >
                  <div className="w-12 h-12 mx-auto mb-2 bg-theme-tertiary rounded-full flex items-center justify-center">
                    <span className="text-lg font-bold text-theme-primary">1</span>
                  </div>
                  <p className="text-theme-primary font-medium">Individual</p>
                  <p className="text-sm text-theme-secondary">Chat privado</p>
                </button>
                
                <button
                  onClick={() => {
                    setTipo('grupo');
                    setSelectedUsers([]);
                  }}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    tipo === 'grupo'
                      ? 'border-accent bg-accent/10'
                      : 'border-theme hover:border-accent/50'
                  }`}
                >
                  <div className="w-12 h-12 mx-auto mb-2 bg-theme-tertiary rounded-full flex items-center justify-center">
                    <Users className="w-6 h-6 text-theme-primary" />
                  </div>
                  <p className="text-theme-primary font-medium">Grupal</p>
                  <p className="text-sm text-theme-secondary">Chat grupal</p>
                </button>
              </div>
            </div>

            {/* Nombre del grupo */}
            {tipo === 'grupo' && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="bg-theme-secondary border border-theme rounded-2xl p-6"
              >
                <label className="block text-sm font-medium text-theme-secondary mb-2">
                  Nombre del grupo
                </label>
                <input
                  type="text"
                  value={tituloGrupo}
                  onChange={(e) => setTituloGrupo(e.target.value)}
                  placeholder="Ej: Equipo de Trabajo"
                  className="w-full px-4 py-2.5 bg-theme-tertiary border border-theme rounded-xl text-theme-primary placeholder:text-theme-tertiary focus:outline-none focus:border-accent"
                />
              </motion.div>
            )}

            {/* Búsqueda de usuarios */}
            <div className="bg-theme-secondary border border-theme rounded-2xl p-6">
              <h3 className="text-lg font-semibold text-theme-primary mb-4">
                {tipo === 'individual' ? 'Seleccionar destinatario' : 'Seleccionar miembros'}
              </h3>
              
              <div className="relative mb-4">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-theme-tertiary" />
                <input
                  type="text"
                  placeholder="Buscar usuario..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-theme-tertiary border border-theme rounded-xl text-theme-primary placeholder:text-theme-tertiary focus:outline-none focus:border-accent"
                />
              </div>

              {/* Lista de usuarios */}
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {loadingUsers ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin text-accent" />
                  </div>
                ) : filteredUsers.length === 0 ? (
                  <p className="text-center text-theme-secondary py-8">No se encontraron usuarios</p>
                ) : (
                  filteredUsers.map((user) => {
                    const isSelected = selectedUsers.find(u => u.id === user.id);
                    return (
                      <button
                        key={user.id}
                        onClick={() => toggleUserSelection(user)}
                        className={`w-full flex items-center gap-4 p-3 rounded-xl transition-all ${
                          isSelected
                            ? 'bg-accent/10 border border-accent'
                            : 'bg-theme-tertiary/50 hover:bg-theme-hover border border-transparent'
                        }`}
                      >
                        <div className="w-10 h-10 bg-gradient-to-br from-theme-tertiary to-theme-hover rounded-full flex items-center justify-center text-sm font-bold text-theme-primary">
                          {user.nombre[0]}{user.apellidos?.[0]}
                        </div>
                        <div className="flex-1 text-left">
                          <p className="text-theme-primary font-medium">
                            {user.nombre} {user.apellidos}
                          </p>
                          <p className="text-sm text-theme-secondary">{user.email}</p>
                        </div>
                        
                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                          isSelected
                            ? 'bg-accent border-accent'
                            : 'border-theme-tertiary'
                        }`}>
                          {isSelected && <Check className="w-4 h-4 text-slate-950" />}
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            {/* Botones de acción */}
            <div className="flex gap-3">
              <button
                onClick={() => navigate('/comunicaciones/mensajes')}
                className="flex-1 py-3 border border-theme text-theme-secondary rounded-xl hover:bg-theme-tertiary transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleNext}
                disabled={selectedUsers.length === 0}
                className="flex-1 py-3 bg-accent text-slate-950 font-medium rounded-xl hover:bg-accent-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                Continuar
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            {/* Resumen */}
            <div className="bg-theme-secondary border border-theme rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-6">
                <button 
                  onClick={() => setStep(1)}
                  className="p-2 text-theme-secondary hover:text-theme-primary hover:bg-theme-hover rounded-lg transition-colors"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <h3 className="text-lg font-semibold text-theme-primary">Confirmar</h3>
              </div>

              <div className="space-y-4">
                <div className="p-4 bg-theme-tertiary/50 rounded-xl">
                  <p className="text-sm text-theme-secondary mb-1">Tipo</p>
                  <p className="text-theme-primary font-medium capitalize">{tipo}</p>
                </div>
                
                {tipo === 'grupo' && (
                  <div className="p-4 bg-theme-tertiary/50 rounded-xl">
                    <p className="text-sm text-theme-secondary mb-1">Nombre del grupo</p>
                    <p className="text-theme-primary font-medium">{tituloGrupo}</p>
                  </div>
                )}

                <div className="p-4 bg-theme-tertiary/50 rounded-xl">
                  <p className="text-sm text-theme-secondary mb-3">
                    {tipo === 'individual' ? 'Destinatario' : `Miembros (${selectedUsers.length})`}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {selectedUsers.map(user => (
                      <div 
                        key={user.id}
                        className="flex items-center gap-2 px-3 py-1.5 bg-theme-secondary rounded-full border border-theme"
                      >
                        <div className="w-6 h-6 bg-accent/20 rounded-full flex items-center justify-center text-xs font-bold text-accent">
                          {user.nombre[0]}
                        </div>
                        <span className="text-sm text-theme-primary">
                          {user.nombre} {user.apellidos}
                        </span>
                        <button 
                          onClick={() => toggleUserSelection(user)}
                          className="text-theme-tertiary hover:text-red-400"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Botones de acción */}
            <div className="flex gap-3">
              <button
                onClick={() => setStep(1)}
                className="flex-1 py-3 border border-theme text-theme-secondary rounded-xl hover:bg-theme-tertiary transition-colors"
              >
                Volver
              </button>
              <button
                onClick={handleCreate}
                disabled={loading}
                className="flex-1 py-3 bg-accent text-slate-950 font-medium rounded-xl hover:bg-accent-hover transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Creando...
                  </>
                ) : (
                  'Crear conversación'
                )}
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </AppLayout>
  );
}
