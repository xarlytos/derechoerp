// M13 - Integraciones: LexNET
// Conexión con el sistema LexNET de comunicaciones judiciales - CONECTADO AL BACKEND

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Building2, Link, CheckCircle, XCircle, AlertCircle,
  Send, Download, Upload, RefreshCw, Settings, Clock,
  FileText, User, Eye, Search, Filter, ArrowLeft,
  Plus
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { integracionesService, type Integracion, type ComunicacionLexnet, type EstadisticasLexnet } from '@/services/integracionesService';
import { toast } from 'sonner';

export default function Lexnet() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'bandeja' | 'enviados' | 'redactar'>('bandeja');
  const [integracion, setIntegracion] = useState<Integracion | null>(null);
  const [comunicaciones, setComunicaciones] = useState<ComunicacionLexnet[]>([]);
  const [estadisticas, setEstadisticas] = useState<EstadisticasLexnet | null>(null);
  const [cargando, setCargando] = useState(true);
  const [sincronizando, setSincronizando] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [enviando, setEnviando] = useState(false);

  // Formulario de nueva comunicación
  const [formData, setFormData] = useState({
    organismo: '',
    expediente: '',
    asunto: '',
    contenido: '',
    adjuntos: [] as string[],
  });

  // Cargar datos al montar
  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      setCargando(true);
      
      // Buscar integración LexNET
      const integraciones = await integracionesService.getIntegraciones({ tipo: 'LEXNET' });
      
      if (integraciones.length === 0) {
        // Crear integración LexNET si no existe
        const catalogo = await integracionesService.getCatalogo();
        const lexnetCatalogo = catalogo.find(i => i.tipo === 'LEXNET');
        
        if (lexnetCatalogo) {
          const nuevaIntegracion = await integracionesService.createIntegracion({
            tipo: 'LEXNET',
            nombre: lexnetCatalogo.nombre,
            descripcion: lexnetCatalogo.descripcion,
            icono: lexnetCatalogo.icono,
            color: lexnetCatalogo.color,
          });
          setIntegracion(nuevaIntegracion);
        }
      } else {
        setIntegracion(integraciones[0]);
        
        // Cargar comunicaciones y estadísticas
        const [comsData, statsData] = await Promise.all([
          integracionesService.getComunicacionesLexnet(integraciones[0].id, { limit: 50 }),
          integracionesService.getEstadisticasLexnet(integraciones[0].id),
        ]);
        
        setComunicaciones(comsData.data);
        setEstadisticas(statsData);
      }
    } catch (error: any) {
      console.error('Error al cargar LexNET:', error);
      toast.error('Error al cargar LexNET: ' + error.message);
    } finally {
      setCargando(false);
    }
  };

  const handleSync = async () => {
    if (!integracion) return;
    
    try {
      setSincronizando(true);
      await integracionesService.sincronizar(integracion.id);
      toast.success('Sincronización completada');
      await cargarDatos();
    } catch (error: any) {
      console.error('Error al sincronizar:', error);
      toast.error('Error al sincronizar: ' + error.message);
    } finally {
      setSincronizando(false);
    }
  };

  const handleConnect = async () => {
    if (!integracion) return;
    
    try {
      await integracionesService.conectar(integracion.id, {
        accessToken: 'lexnet-token-' + Date.now(),
      });
      toast.success('Conectado a LexNET');
      await cargarDatos();
    } catch (error: any) {
      console.error('Error al conectar:', error);
      toast.error('Error al conectar: ' + error.message);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!integracion) return;
    
    try {
      setEnviando(true);
      await integracionesService.createComunicacionLexnet(integracion.id, {
        tipo: 'ENVIADO',
        organismo: formData.organismo,
        expedienteNumero: formData.expediente,
        asunto: formData.asunto,
        contenido: formData.contenido,
        adjuntos: formData.adjuntos,
      });
      
      toast.success('Comunicación enviada correctamente');
      setFormData({ organismo: '', expediente: '', asunto: '', contenido: '', adjuntos: [] });
      setActiveTab('enviados');
      await cargarDatos();
    } catch (error: any) {
      console.error('Error al enviar:', error);
      toast.error('Error al enviar: ' + error.message);
    } finally {
      setEnviando(false);
    }
  };

  const getEstadoIcon = (estado: string) => {
    switch (estado) {
      case 'ENTREGADO': return <CheckCircle className="w-4 h-4 text-emerald-400" />;
      case 'LEIDO': return <Eye className="w-4 h-4 text-blue-400" />;
      case 'PENDIENTE': return <Clock className="w-4 h-4 text-amber-400" />;
      case 'FALLIDO': return <XCircle className="w-4 h-4 text-red-400" />;
      default: return <AlertCircle className="w-4 h-4 text-gray-400" />;
    }
  };

  const filteredComunicaciones = comunicaciones.filter(c => {
    const matchesSearch = 
      c.asunto?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.expedienteNumero?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.organismo?.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (activeTab === 'bandeja') return matchesSearch && c.tipo === 'RECIBIDO';
    if (activeTab === 'enviados') return matchesSearch && c.tipo === 'ENVIADO';
    return matchesSearch;
  });

  if (cargando) {
    return (
      <AppLayout title="LexNET" subtitle="Comunicaciones judiciales">
        <div className="p-6 flex items-center justify-center h-64">
          <div className="flex flex-col items-center gap-4">
            <RefreshCw className="w-8 h-8 text-accent animate-spin" />
            <p className="text-theme-secondary">Cargando LexNET...</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  if (!integracion || integracion.estado === 'DESCONECTADO') {
    return (
      <AppLayout title="LexNET" subtitle="Comunicaciones judiciales">
        <div className="p-6">
          <div className="bg-theme-card border border-theme rounded-xl p-8 text-center max-w-md mx-auto">
            <Building2 className="w-16 h-16 text-blue-400 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-theme-primary mb-2">LexNET no conectado</h2>
            <p className="text-theme-secondary mb-6">
              Conecta tu cuenta de LexNET para enviar y recibir comunicaciones judiciales.
            </p>
            <button
              onClick={handleConnect}
              className="px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-xl font-medium transition-colors flex items-center gap-2 mx-auto"
            >
              <Link className="w-4 h-4" />
              Conectar LexNET
            </button>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout title="LexNET" subtitle="Comunicaciones judiciales">
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/integraciones')}
              className="p-2 hover:bg-theme-tertiary rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-theme-secondary" />
            </button>
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-700 rounded-xl flex items-center justify-center">
              <Building2 className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-theme-primary">LexNET</h1>
              <p className="text-theme-secondary">Comunicaciones judiciales electrónicas</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full ${
              integracion.estado === 'CONECTADO' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
            }`}>
              {integracion.estado === 'CONECTADO' ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
              <span className="text-sm font-medium">
                {integracion.estado === 'CONECTADO' ? 'Conectado' : 'Desconectado'}
              </span>
            </div>
            
            <button
              onClick={handleSync}
              disabled={sincronizando}
              className="flex items-center gap-2 px-4 py-2 bg-theme-card border border-theme text-theme-secondary rounded-xl hover:text-theme-primary transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${sincronizando ? 'animate-spin' : ''}`} />
              Sincronizar
            </button>
          </div>
        </div>

        {/* Stats */}
        {estadisticas && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-theme-card border border-theme rounded-xl p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-500/20 rounded-xl flex items-center justify-center">
                  <FileText className="w-5 h-5 text-blue-400" />
                </div>
                <div>
                  <p className="text-sm text-theme-secondary">Recibidos</p>
                  <p className="text-2xl font-bold text-theme-primary">{estadisticas.recibidos}</p>
                </div>
              </div>
            </div>
            <div className="bg-theme-card border border-theme rounded-xl p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-emerald-500/20 rounded-xl flex items-center justify-center">
                  <Send className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                  <p className="text-sm text-theme-secondary">Enviados</p>
                  <p className="text-2xl font-bold text-theme-primary">{estadisticas.enviados}</p>
                </div>
              </div>
            </div>
            <div className="bg-theme-card border border-theme rounded-xl p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-amber-500/20 rounded-xl flex items-center justify-center">
                  <Clock className="w-5 h-5 text-amber-400" />
                </div>
                <div>
                  <p className="text-sm text-theme-secondary">Pendientes</p>
                  <p className="text-2xl font-bold text-theme-primary">{estadisticas.pendientes}</p>
                </div>
              </div>
            </div>
            <div className="bg-theme-card border border-theme rounded-xl p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-purple-500/20 rounded-xl flex items-center justify-center">
                  <Link className="w-5 h-5 text-purple-400" />
                </div>
                <div>
                  <p className="text-sm text-theme-secondary">Última sync</p>
                  <p className="text-xl font-bold text-theme-primary">
                    {integracion.ultimaSincronizacion 
                      ? new Date(integracion.ultimaSincronizacion).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
                      : 'Nunca'
                    }
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-2 border-b border-theme">
          <button
            onClick={() => setActiveTab('bandeja')}
            className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors ${
              activeTab === 'bandeja' ? 'border-accent text-accent' : 'border-transparent text-theme-secondary'
            }`}
          >
            <FileText className="w-4 h-4" />
            Bandeja de Entrada
            {estadisticas && estadisticas.recibidos > 0 && (
              <span className="px-2 py-0.5 text-xs bg-amber-500/20 text-amber-400 rounded-full">{estadisticas.recibidos}</span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('enviados')}
            className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors ${
              activeTab === 'enviados' ? 'border-accent text-accent' : 'border-transparent text-theme-secondary'
            }`}
          >
            <Send className="w-4 h-4" />
            Enviados
          </button>
          <button
            onClick={() => setActiveTab('redactar')}
            className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors ${
              activeTab === 'redactar' ? 'border-accent text-accent' : 'border-transparent text-theme-secondary'
            }`}
          >
            <Plus className="w-4 h-4" />
            Nueva Comunicación
          </button>
        </div>

        {/* Contenido: Bandeja / Enviados */}
        {(activeTab === 'bandeja' || activeTab === 'enviados') && (
          <>
            {/* Buscador */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-theme-muted" />
              <input
                type="text"
                placeholder="Buscar comunicaciones..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-theme-card border border-theme rounded-xl text-theme-primary placeholder-theme-muted focus:outline-none focus:border-accent"
              />
            </div>

            {/* Lista */}
            <div className="space-y-2">
              {filteredComunicaciones.length === 0 ? (
                <div className="text-center py-12 bg-theme-card border border-theme rounded-xl">
                  <FileText className="w-12 h-12 text-theme-muted mx-auto mb-4" />
                  <p className="text-theme-secondary">
                    {activeTab === 'bandeja' 
                      ? 'No hay comunicaciones en la bandeja de entrada' 
                      : 'No hay comunicaciones enviadas'}
                  </p>
                </div>
              ) : (
                filteredComunicaciones.map((com) => (
                  <motion.div
                    key={com.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-theme-card border border-theme rounded-xl p-4 hover:border-accent/50 transition-colors cursor-pointer"
                  >
                    <div className="flex items-start gap-4">
                      <div className={`mt-1 ${com.tipo === 'ENVIADO' ? 'text-emerald-400' : 'text-blue-400'}`}>
                        {com.tipo === 'ENVIADO' ? <Send className="w-5 h-5" /> : <FileText className="w-5 h-5" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-medium text-theme-primary">{com.asunto}</h3>
                          {getEstadoIcon(com.estado)}
                        </div>
                        <p className="text-sm text-theme-secondary">{com.organismo}</p>
                        <div className="flex items-center gap-4 mt-2 text-xs text-theme-muted">
                          <span className="flex items-center gap-1">
                            <FileText className="w-3 h-3" />
                            {com.expedienteNumero || 'Sin expediente'}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {new Date(com.createdAt).toLocaleString('es-ES')}
                          </span>
                          {com.numeroReferencia && (
                            <span className="px-2 py-0.5 bg-theme-tertiary rounded text-xs">
                              {com.numeroReferencia}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button className="p-2 text-theme-muted hover:text-theme-primary hover:bg-theme-tertiary rounded-lg">
                          <Eye className="w-4 h-4" />
                        </button>
                        <button className="p-2 text-theme-muted hover:text-theme-primary hover:bg-theme-tertiary rounded-lg">
                          <Download className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </>
        )}

        {/* Contenido: Redactar */}
        {activeTab === 'redactar' && (
          <form onSubmit={handleSubmit} className="bg-theme-card border border-theme rounded-xl p-6">
            <h3 className="font-semibold text-theme-primary mb-4">Nueva Comunicación LexNET</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-theme-primary mb-2">Organismo destino *</label>
                <select 
                  required
                  value={formData.organismo}
                  onChange={(e) => setFormData({...formData, organismo: e.target.value})}
                  className="w-full px-4 py-2 bg-theme-tertiary border border-theme rounded-xl text-theme-primary"
                >
                  <option value="">Selecciona un organismo</option>
                  <option>Juzgado de Primera Instancia nº 1 - Madrid</option>
                  <option>Audiencia Provincial - Madrid</option>
                  <option>Juzgado de lo Social nº 5 - Madrid</option>
                  <option>Juzgado de lo Mercantil - Barcelona</option>
                  <option>Audiencia Nacional</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-theme-primary mb-2">Expediente</label>
                <input
                  type="text"
                  value={formData.expediente}
                  onChange={(e) => setFormData({...formData, expediente: e.target.value})}
                  placeholder="EXP-2024-XXX"
                  className="w-full px-4 py-2 bg-theme-tertiary border border-theme rounded-xl text-theme-primary"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-theme-primary mb-2">Asunto *</label>
                <input
                  type="text"
                  required
                  value={formData.asunto}
                  onChange={(e) => setFormData({...formData, asunto: e.target.value})}
                  placeholder="Asunto de la comunicación"
                  className="w-full px-4 py-2 bg-theme-tertiary border border-theme rounded-xl text-theme-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-theme-primary mb-2">Contenido</label>
                <textarea
                  value={formData.contenido}
                  onChange={(e) => setFormData({...formData, contenido: e.target.value})}
                  placeholder="Escribe el contenido de la comunicación..."
                  rows={6}
                  className="w-full px-4 py-2 bg-theme-tertiary border border-theme rounded-xl text-theme-primary resize-none"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-theme-primary mb-2">Documento adjunto</label>
                <div className="border-2 border-dashed border-theme rounded-xl p-4 text-center hover:border-accent/50 transition-colors cursor-pointer">
                  <Upload className="w-8 h-8 text-theme-muted mx-auto mb-2" />
                  <p className="text-sm text-theme-secondary">Arrastra archivos o haz clic para subir</p>
                  <p className="text-xs text-theme-muted mt-1">PDF, DOCX (max. 10MB)</p>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setActiveTab('bandeja')}
                  className="flex-1 py-3 border border-theme text-theme-secondary rounded-xl hover:bg-theme-tertiary"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  disabled={enviando}
                  className="flex-1 py-3 bg-blue-500 hover:bg-blue-600 text-white font-medium rounded-xl flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {enviando ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      Enviando...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      Enviar a LexNET
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </AppLayout>
  );
}
