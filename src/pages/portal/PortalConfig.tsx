import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Settings, Bell, Mail, Lock, User, Smartphone, Globe,
  Shield, Moon, Sun, Eye, EyeOff, CheckCircle, AlertCircle,
  ChevronRight, Save, X, Camera, CreditCard, FileText
} from 'lucide-react';

interface PortalConfigProps {
  clienteInfo?: {
    nombre: string;
    email: string;
    telefono?: string;
    direccion?: string;
  };
  onSave?: (config: any) => Promise<void>;
}

interface NotificationSettings {
  email: boolean;
  push: boolean;
  cases: boolean;
  invoices: boolean;
  hearings: boolean;
  messages: boolean;
  marketing: boolean;
}

interface PrivacySettings {
  shareData: boolean;
  publicProfile: boolean;
  activityVisible: boolean;
}

export default function PortalConfig({ 
  clienteInfo = { nombre: '', email: '' },
  onSave 
}: PortalConfigProps) {
  const [activeTab, setActiveTab] = useState<'profile' | 'notifications' | 'privacy' | 'security'>('profile');
  const [isSaving, setIsSaving] = useState(false);
  const [showToast, setShowToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  
  // Estados de configuración
  const [profile, setProfile] = useState({
    nombre: clienteInfo.nombre,
    email: clienteInfo.email,
    telefono: clienteInfo.telefono || '',
    direccion: clienteInfo.direccion || '',
  });
  
  const [notifications, setNotifications] = useState<NotificationSettings>({
    email: true,
    push: true,
    cases: true,
    invoices: true,
    hearings: true,
    messages: true,
    marketing: false,
  });
  
  const [privacy, setPrivacy] = useState<PrivacySettings>({
    shareData: false,
    publicProfile: false,
    activityVisible: true,
  });
  
  const [passwordForm, setPasswordForm] = useState({
    current: '',
    new: '',
    confirm: '',
  });
  
  const [showPassword, setShowPassword] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  const handleSave = async () => {
    if (!onSave) return;
    
    setIsSaving(true);
    try {
      await onSave({
        profile,
        notifications,
        privacy,
      });
      setShowToast({ message: 'Configuración guardada correctamente', type: 'success' });
    } catch (error) {
      setShowToast({ message: 'Error al guardar la configuración', type: 'error' });
    } finally {
      setIsSaving(false);
      setTimeout(() => setShowToast(null), 3000);
    }
  };

  const handlePasswordChange = async () => {
    if (passwordForm.new !== passwordForm.confirm) {
      setShowToast({ message: 'Las contraseñas no coinciden', type: 'error' });
      return;
    }
    
    setShowToast({ message: 'Contraseña actualizada correctamente', type: 'success' });
    setPasswordForm({ current: '', new: '', confirm: '' });
    setTimeout(() => setShowToast(null), 3000);
  };

  const tabs = [
    { id: 'profile' as const, label: 'Perfil', icon: User },
    { id: 'notifications' as const, label: 'Notificaciones', icon: Bell },
    { id: 'privacy' as const, label: 'Privacidad', icon: Shield },
    { id: 'security' as const, label: 'Seguridad', icon: Lock },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-theme-primary">Configuración</h2>
          <p className="text-sm text-theme-secondary">Gestiona tus preferencias y datos personales</p>
        </div>
        
        {onSave && (
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="flex items-center gap-2 px-4 py-2 bg-accent text-white rounded-xl hover:bg-accent-hover transition-colors disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {isSaving ? 'Guardando...' : 'Guardar cambios'}
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-theme pb-4">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-colors ${
              activeTab === tab.id 
                ? 'bg-accent text-white' 
                : 'text-theme-secondary hover:text-theme-primary hover:bg-theme-secondary/60'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            <span className="hidden sm:inline">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Contenido según tab */}
      <AnimatePresence mode="wait">
        {activeTab === 'profile' && (
          <motion.div
            key="profile"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-theme-secondary/60 border border-theme rounded-2xl p-6 space-y-6"
          >
            <div className="flex items-center gap-4 mb-6">
              <div className="relative">
                <div className="w-20 h-20 bg-accent/10 rounded-full flex items-center justify-center text-2xl font-bold text-accent"
                >
                  {profile.nombre?.charAt(0) || 'C'}
                </div>
                <button className="absolute -bottom-1 -right-1 w-8 h-8 bg-accent text-white rounded-full flex items-center justify-center hover:bg-accent-hover transition-colors"
                >
                  <Camera className="w-4 h-4" />
                </button>
              </div>
              
              <div>
                <h3 className="text-lg font-semibold text-theme-primary">Foto de perfil</h3>
                <p className="text-sm text-theme-secondary">Esta imagen se mostrará en tu perfil</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-theme-primary mb-2">Nombre completo</label>
                <input
                  type="text"
                  value={profile.nombre}
                  onChange={(e) => setProfile({ ...profile, nombre: e.target.value })}
                  className="w-full px-4 py-3 bg-theme-tertiary/30 border border-theme rounded-xl text-theme-primary focus:outline-none focus:border-accent"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-theme-primary mb-2">Correo electrónico</label>
                <input
                  type="email"
                  value={profile.email}
                  onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                  className="w-full px-4 py-3 bg-theme-tertiary/30 border border-theme rounded-xl text-theme-primary focus:outline-none focus:border-accent"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-theme-primary mb-2">Teléfono</label>
                <input
                  type="tel"
                  value={profile.telefono}
                  onChange={(e) => setProfile({ ...profile, telefono: e.target.value })}
                  className="w-full px-4 py-3 bg-theme-tertiary/30 border border-theme rounded-xl text-theme-primary focus:outline-none focus:border-accent"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-theme-primary mb-2">Dirección</label>
                <input
                  type="text"
                  value={profile.direccion}
                  onChange={(e) => setProfile({ ...profile, direccion: e.target.value })}
                  className="w-full px-4 py-3 bg-theme-tertiary/30 border border-theme rounded-xl text-theme-primary focus:outline-none focus:border-accent"
                />
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'notifications' && (
          <motion.div
            key="notifications"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-theme-secondary/60 border border-theme rounded-2xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between p-4 bg-theme-tertiary/30 rounded-xl">
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-accent" />
                <div>
                  <p className="font-medium text-theme-primary">Notificaciones por email</p>
                  <p className="text-sm text-theme-muted">Recibe actualizaciones en tu correo</p>
                </div>
              </div>
              
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={notifications.email}
                  onChange={(e) => setNotifications({ ...notifications, email: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-theme-tertiary peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-accent"></div>
              </label>
            </div>

            <div className="flex items-center justify-between p-4 bg-theme-tertiary/30 rounded-xl">
              <div className="flex items-center gap-3">
                <Smartphone className="w-5 h-5 text-accent" />
                <div>
                  <p className="font-medium text-theme-primary">Notificaciones push</p>
                  <p className="text-sm text-theme-muted">Alertas en tu dispositivo móvil</p>
                </div>
              </div>
              
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={notifications.push}
                  onChange={(e) => setNotifications({ ...notifications, push: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-theme-tertiary peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-accent"></div>
              </label>
            </div>

            <div className="border-t border-theme pt-4 mt-4">
              <h4 className="font-medium text-theme-primary mb-4">Tipos de notificaciones</h4>
              
              <div className="space-y-3">
                {[
                  { key: 'cases', label: 'Actualizaciones de expedientes', desc: 'Cambios en tus casos' },
                  { key: 'invoices', label: 'Facturas y pagos', desc: 'Nuevas facturas y recordatorios' },
                  { key: 'hearings', label: 'Audiencias y citas', desc: 'Recordatorios de eventos' },
                  { key: 'messages', label: 'Mensajes', desc: 'Nuevos mensajes del bufete' },
                  { key: 'marketing', label: 'Comunicaciones comerciales', desc: 'Novedades y promociones' },
                ].map((item) => (
                  <div key={item.key} className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-theme-primary">{item.label}</p>
                      <p className="text-sm text-theme-muted">{item.desc}</p>
                    </div>
                    
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={notifications[item.key as keyof NotificationSettings]}
                        onChange={(e) => setNotifications({ 
                          ...notifications, 
                          [item.key]: e.target.checked 
                        })}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-theme-tertiary peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-accent"></div>
                    </label>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'privacy' && (
          <motion.div
            key="privacy"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-theme-secondary/60 border border-theme rounded-2xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between p-4 bg-theme-tertiary/30 rounded-xl">
              <div className="flex items-center gap-3">
                <Globe className="w-5 h-5 text-accent" />
                <div>
                  <p className="font-medium text-theme-primary">Compartir datos de uso</p>
                  <p className="text-sm text-theme-muted">Ayuda a mejorar el servicio</p>
                </div>
              </div>
              
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={privacy.shareData}
                  onChange={(e) => setPrivacy({ ...privacy, shareData: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-theme-tertiary peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-accent"></div>
              </label>
            </div>

            <div className="flex items-center justify-between p-4 bg-theme-tertiary/30 rounded-xl">
              <div className="flex items-center gap-3">
                <User className="w-5 h-5 text-accent" />
                <div>
                  <p className="font-medium text-theme-primary">Perfil público</p>
                  <p className="text-sm text-theme-muted">Otros usuarios pueden verte</p>
                </div>
              </div>
              
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={privacy.publicProfile}
                  onChange={(e) => setPrivacy({ ...privacy, publicProfile: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-theme-tertiary peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-accent"></div>
              </label>
            </div>

            <div className="flex items-center justify-between p-4 bg-theme-tertiary/30 rounded-xl">
              <div className="flex items-center gap-3">
                <Eye className="w-5 h-5 text-accent" />
                <div>
                  <p className="font-medium text-theme-primary">Actividad visible</p>
                  <p className="text-sm text-theme-muted">Mostrar estado de actividad</p>
                </div>
              </div>
              
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={privacy.activityVisible}
                  onChange={(e) => setPrivacy({ ...privacy, activityVisible: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-theme-tertiary peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-accent"></div>
              </label>
            </div>
          </motion.div>
        )}

        {activeTab === 'security' && (
          <motion.div
            key="security"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            {/* Cambiar contraseña */}
            <div className="bg-theme-secondary/60 border border-theme rounded-2xl p-6">
              <h3 className="text-lg font-semibold text-theme-primary mb-4 flex items-center gap-2">
                <Lock className="w-5 h-5 text-accent" />
                Cambiar contraseña
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-theme-primary mb-2">Contraseña actual</label>
                  <div className="relative">
                    <input
                      type={showPassword.current ? 'text' : 'password'}
                      value={passwordForm.current}
                      onChange={(e) => setPasswordForm({ ...passwordForm, current: e.target.value })}
                      className="w-full px-4 py-3 pr-10 bg-theme-tertiary/30 border border-theme rounded-xl text-theme-primary focus:outline-none focus:border-accent"
                    />
                    <button
                      onClick={() => setShowPassword({ ...showPassword, current: !showPassword.current })}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-theme-muted hover:text-theme-primary"
                    >
                      {showPassword.current ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-theme-primary mb-2">Nueva contraseña</label>
                  <div className="relative">
                    <input
                      type={showPassword.new ? 'text' : 'password'}
                      value={passwordForm.new}
                      onChange={(e) => setPasswordForm({ ...passwordForm, new: e.target.value })}
                      className="w-full px-4 py-3 pr-10 bg-theme-tertiary/30 border border-theme rounded-xl text-theme-primary focus:outline-none focus:border-accent"
                    />
                    <button
                      onClick={() => setShowPassword({ ...showPassword, new: !showPassword.new })}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-theme-muted hover:text-theme-primary"
                    >
                      {showPassword.new ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-theme-primary mb-2">Confirmar nueva contraseña</label>
                  <div className="relative">
                    <input
                      type={showPassword.confirm ? 'text' : 'password'}
                      value={passwordForm.confirm}
                      onChange={(e) => setPasswordForm({ ...passwordForm, confirm: e.target.value })}
                      className="w-full px-4 py-3 pr-10 bg-theme-tertiary/30 border border-theme rounded-xl text-theme-primary focus:outline-none focus:border-accent"
                    />
                    <button
                      onClick={() => setShowPassword({ ...showPassword, confirm: !showPassword.confirm })}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-theme-muted hover:text-theme-primary"
                    >
                      {showPassword.confirm ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>
                
                <button
                  onClick={handlePasswordChange}
                  disabled={!passwordForm.current || !passwordForm.new || !passwordForm.confirm}
                  className="w-full py-3 bg-accent text-white font-medium rounded-xl hover:bg-accent-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Actualizar contraseña
                </button>
              </div>
            </div>

            {/* 2FA */}
            <div className="bg-theme-secondary/60 border border-theme rounded-2xl p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Shield className="w-5 h-5 text-accent" />
                  <div>
                    <p className="font-semibold text-theme-primary">Autenticación de dos factores</p>
                    <p className="text-sm text-theme-muted">Añade una capa extra de seguridad</p>
                  </div>
                </div>
                
                <button className="px-4 py-2 bg-theme-tertiary text-theme-primary rounded-xl hover:bg-theme-secondary transition-colors">
                  Configurar
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toast */}
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className={`fixed bottom-6 left-1/2 -translate-x-1/2 px-6 py-3 rounded-xl shadow-lg flex items-center gap-3 z-50 ${
              showToast.type === 'success' ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'
            }`}
          >
            {showToast.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
            <span>{showToast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export { PortalConfig };
export type { PortalConfigProps };
