// M13 - Integraciones: Registro Civil
// Consulta de nacimientos, defunciones y matrimonios - CONECTADO AL BACKEND

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  BookOpen, Search, UserPlus, Heart, CheckCircle, 
  XCircle, AlertCircle, Calendar, FileText, Download, 
  RefreshCw, Settings, Filter, Users, ArrowLeft, Link
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { integracionesService, type Integracion, type RegistroCivil as RegistroCivilType } from '@/services/integracionesService';
import { toast } from 'sonner';

type TipoRegistro = 'NACIMIENTO' | 'DEFUNCION' | 'MATRIMONIO';

export default function RegistroCivil() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TipoRegistro>('NACIMIENTO');
  const [integracion, setIntegracion] = useState<Integracion | null>(null);
  const [cargando, setCargando] = useState(true);
  const [isSearching, setIsSearching] = useState(false);
  const [resultados, setResultados] = useState<RegistroCivilType[]>([]);
  const [busquedaRealizada, setBusquedaRealizada] = useState(false);
  const [sincronizando, setSincronizando] = useState(false);
  
  // Formulario de búsqueda
  const [formData, setFormData] = useState({
    nombre: '',
    primerApellido: '',
    segundoApellido: '',
    dni: '',
    fechaDesde: '',
    fechaHasta: '',
  });

  // Cargar datos al montar
  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      setCargando(true);
      
      // Buscar integración Registro Civil
      const integraciones = await integracionesService.getIntegraciones({ tipo: 'REGISTRO_CIVIL' });
      
      if (integraciones.length === 0) {
        // Crear integración si no existe
        const catalogo = await integracionesService.getCatalogo();
        const rcCatalogo = catalogo.find(i => i.tipo === 'REGISTRO_CIVIL');
        
        if (rcCatalogo) {
          const nuevaIntegracion = await integracionesService.createIntegracion({
            tipo: 'REGISTRO_CIVIL',
            nombre: rcCatalogo.nombre,
            descripcion: rcCatalogo.descripcion,
            icono: rcCatalogo.icono,
            color: rcCatalogo.color,
          });
          setIntegracion(nuevaIntegracion);
        }
      } else {
        setIntegracion(integraciones[0]);
        
        // Cargar registros previos si está conectado
        if (integraciones[0].estado === 'CONECTADO') {
          const registrosData = await integracionesService.getRegistrosCiviles(integraciones[0].id, { 
            tipo: activeTab,
            limit: 20 
          });
          setResultados(registrosData.data);
        }
      }
    } catch (error: any) {
      console.error('Error al cargar Registro Civil:', error);
      toast.error('Error al cargar Registro Civil: ' + error.message);
    } finally {
      setCargando(false);
    }
  };

  const handleConnect = async () => {
    if (!integracion) return;
    
    try {
      await integracionesService.conectar(integracion.id, {
        accessToken: 'registro-civil-token-' + Date.now(),
      });
      toast.success('Conectado a Registro Civil');
      await cargarDatos();
    } catch (error: any) {
      console.error('Error al conectar:', error);
      toast.error('Error al conectar: ' + error.message);
    }
  };

  const handleDisconnect = async () => {
    if (!integracion) return;
    
    if (!confirm('¿Estás seguro de desconectar Registro Civil?')) return;
    
    try {
      await integracionesService.desconectar(integracion.id);
      toast.success('Desconectado de Registro Civil');
      await cargarDatos();
    } catch (error: any) {
      console.error('Error al desconectar:', error);
      toast.error('Error al desconectar');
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

  const handleSearch = async () => {
    if (!integracion) return;
    
    setIsSearching(true);
    setBusquedaRealizada(true);
    
    try {
      const response = await integracionesService.buscarRegistroCivil(integracion.id, {
        tipo: activeTab,
        nombre: formData.nombre || undefined,
        primerApellido: formData.primerApellido || undefined,
        segundoApellido: formData.segundoApellido || undefined,
        dni: formData.dni || undefined,
        fechaDesde: formData.fechaDesde || undefined,
        fechaHasta: formData.fechaHasta || undefined,
      });
      
      setResultados(response.data);
      
      if (response.data.length === 0) {
        toast.info('No se encontraron registros con los criterios de búsqueda');
      } else {
        toast.success(`${response.data.length} registros encontrados`);
      }
    } catch (error: any) {
      console.error('Error al buscar:', error);
      toast.error('Error al buscar: ' + error.message);
    } finally {
      setIsSearching(false);
    }
  };

  const getTipoIcon = (tipo: TipoRegistro) => {
    switch (tipo) {
      case 'NACIMIENTO': return <UserPlus className="w-5 h-5" />;
      case 'DEFUNCION': return <BookOpen className="w-5 h-5" />;
      case 'MATRIMONIO': return <Heart className="w-5 h-5" />;
    }
  };

  const getTipoLabel = (tipo: TipoRegistro) => {
    switch (tipo) {
      case 'NACIMIENTO': return 'Nacimiento';
      case 'DEFUNCION': return 'Defunción';
      case 'MATRIMONIO': return 'Matrimonio';
    }
  };

  const getTipoColor = (tipo: TipoRegistro) => {
    switch (tipo) {
      case 'NACIMIENTO': return 'bg-emerald-500/20 text-emerald-400';
      case 'DEFUNCION': return 'bg-gray-500/20 text-gray-400';
      case 'MATRIMONIO': return 'bg-pink-500/20 text-pink-400';
    }
  };

  // Contar registros por tipo
  const stats = {
    NACIMIENTO: resultados.filter(r => r.tipo === 'NACIMIENTO').length,
    DEFUNCION: resultados.filter(r => r.tipo === 'DEFUNCION').length,
    MATRIMONIO: resultados.filter(r => r.tipo === 'MATRIMONIO').length,
  };

  if (cargando) {
    return (
      <AppLayout title="Registro Civil" subtitle="Consulta de datos registrales">
        <div className="p-6 flex items-center justify-center h-64">
          <div className="flex flex-col items-center gap-4">
            <RefreshCw className="w-8 h-8 text-accent animate-spin" />
            <p className="text-theme-secondary">Cargando Registro Civil...</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  if (!integracion || integracion.estado === 'DESCONECTADO') {
    return (
      <AppLayout title="Registro Civil" subtitle="Consulta de datos registrales">
        <div className="p-6">
          <div className="bg-theme-card border border-theme rounded-xl p-8 text-center max-w-md mx-auto">
            <BookOpen className="w-16 h-16 text-amber-400 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-theme-primary mb-2">Registro Civil no conectado</h2>
            <p className="text-theme-secondary mb-6">
              Conecta el servicio de Registro Civil para consultar nacimientos, defunciones y matrimonios.
            </p>
            <button
              onClick={handleConnect}
              className="px-6 py-3 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-medium transition-colors flex items-center gap-2 mx-auto"
            >
              <Link className="w-4 h-4" />
              Conectar Registro Civil
            </button>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout title="Registro Civil" subtitle="Consulta de datos registrales">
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
            <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-theme-primary">Registro Civil</h1>
              <p className="text-theme-secondary">Consulta de nacimientos, defunciones y matrimonios</p>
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
            
            <button
              onClick={handleDisconnect}
              className="flex items-center gap-2 px-4 py-2 bg-theme-card border border-theme text-theme-secondary rounded-xl hover:text-red-400 hover:border-red-500/30 transition-colors"
            >
              <XCircle className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div 
            onClick={() => setActiveTab('NACIMIENTO')}
            className={`bg-theme-card border rounded-xl p-4 cursor-pointer transition-all ${
              activeTab === 'NACIMIENTO' ? 'border-emerald-500 ring-1 ring-emerald-500' : 'border-theme hover:border-emerald-500/50'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-emerald-500/20 rounded-xl flex items-center justify-center">
                <UserPlus className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <p className="text-sm text-theme-secondary">Nacimientos</p>
                <p className="text-2xl font-bold text-theme-primary">{stats.NACIMIENTO}</p>
              </div>
            </div>
          </div>
          
          <div 
            onClick={() => setActiveTab('DEFUNCION')}
            className={`bg-theme-card border rounded-xl p-4 cursor-pointer transition-all ${
              activeTab === 'DEFUNCION' ? 'border-gray-500 ring-1 ring-gray-500' : 'border-theme hover:border-gray-500/50'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gray-500/20 rounded-xl flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-gray-400" />
              </div>
              <div>
                <p className="text-sm text-theme-secondary">Defunciones</p>
                <p className="text-2xl font-bold text-theme-primary">{stats.DEFUNCION}</p>
              </div>
            </div>
          </div>
          
          <div 
            onClick={() => setActiveTab('MATRIMONIO')}
            className={`bg-theme-card border rounded-xl p-4 cursor-pointer transition-all ${
              activeTab === 'MATRIMONIO' ? 'border-pink-500 ring-1 ring-pink-500' : 'border-theme hover:border-pink-500/50'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-pink-500/20 rounded-xl flex items-center justify-center">
                <Heart className="w-5 h-5 text-pink-400" />
              </div>
              <div>
                <p className="text-sm text-theme-secondary">Matrimonios</p>
                <p className="text-2xl font-bold text-theme-primary">{stats.MATRIMONIO}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-theme">
          <button
            onClick={() => { setActiveTab('NACIMIENTO'); setResultados([]); setBusquedaRealizada(false); }}
            className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors ${
              activeTab === 'NACIMIENTO' ? 'border-emerald-500 text-emerald-400' : 'border-transparent text-theme-secondary hover:text-theme-primary'
            }`}
          >
            <UserPlus className="w-4 h-4" />
            Nacimientos
          </button>
          <button
            onClick={() => { setActiveTab('DEFUNCION'); setResultados([]); setBusquedaRealizada(false); }}
            className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors ${
              activeTab === 'DEFUNCION' ? 'border-gray-400 text-gray-400' : 'border-transparent text-theme-secondary hover:text-theme-primary'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            Defunciones
          </button>
          <button
            onClick={() => { setActiveTab('MATRIMONIO'); setResultados([]); setBusquedaRealizada(false); }}
            className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors ${
              activeTab === 'MATRIMONIO' ? 'border-pink-500 text-pink-400' : 'border-transparent text-theme-secondary hover:text-theme-primary'
            }`}
          >
            <Heart className="w-4 h-4" />
            Matrimonios
          </button>
        </div>

        {/* Formulario de búsqueda */}
        <div className="bg-theme-card border border-theme rounded-xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <Search className="w-5 h-5 text-accent" />
            <h3 className="font-semibold text-theme-primary">Búsqueda en Registro Civil</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-theme-primary mb-2">Nombre</label>
              <input
                type="text"
                value={formData.nombre}
                onChange={(e) => setFormData({...formData, nombre: e.target.value})}
                placeholder="Nombre completo"
                className="w-full px-4 py-2 bg-theme-tertiary border border-theme rounded-xl text-theme-primary"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-theme-primary mb-2">Primer Apellido</label>
              <input
                type="text"
                value={formData.primerApellido}
                onChange={(e) => setFormData({...formData, primerApellido: e.target.value})}
                placeholder="Primer apellido"
                className="w-full px-4 py-2 bg-theme-tertiary border border-theme rounded-xl text-theme-primary"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-theme-primary mb-2">Segundo Apellido</label>
              <input
                type="text"
                value={formData.segundoApellido}
                onChange={(e) => setFormData({...formData, segundoApellido: e.target.value})}
                placeholder="Segundo apellido"
                className="w-full px-4 py-2 bg-theme-tertiary border border-theme rounded-xl text-theme-primary"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-theme-primary mb-2">DNI/NIE</label>
              <input
                type="text"
                value={formData.dni}
                onChange={(e) => setFormData({...formData, dni: e.target.value})}
                placeholder="12345678A"
                className="w-full px-4 py-2 bg-theme-tertiary border border-theme rounded-xl text-theme-primary"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-theme-primary mb-2">Fecha Desde</label>
              <input
                type="date"
                value={formData.fechaDesde}
                onChange={(e) => setFormData({...formData, fechaDesde: e.target.value})}
                className="w-full px-4 py-2 bg-theme-tertiary border border-theme rounded-xl text-theme-primary"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-theme-primary mb-2">Fecha Hasta</label>
              <input
                type="date"
                value={formData.fechaHasta}
                onChange={(e) => setFormData({...formData, fechaHasta: e.target.value})}
                className="w-full px-4 py-2 bg-theme-tertiary border border-theme rounded-xl text-theme-primary"
              />
            </div>
          </div>
          
          <div className="flex gap-3 mt-4">
            <button
              onClick={handleSearch}
              disabled={isSearching}
              className="flex-1 py-3 bg-accent text-white font-medium rounded-xl hover:bg-accent-hover flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isSearching ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Buscando...
                </>
              ) : (
                <>
                  <Search className="w-4 h-4" />
                  Buscar en Registro Civil
                </>
              )}
            </button>
            
            <button
              onClick={() => {
                setFormData({ nombre: '', primerApellido: '', segundoApellido: '', dni: '', fechaDesde: '', fechaHasta: '' });
                setResultados([]);
                setBusquedaRealizada(false);
              }}
              className="px-4 py-3 border border-theme text-theme-secondary rounded-xl hover:bg-theme-tertiary"
            >
              Limpiar
            </button>
          </div>
        </div>

        {/* Resultados */}
        {busquedaRealizada && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-theme-primary">Resultados de búsqueda</h3>
              <span className="text-sm text-theme-secondary">{resultados.length} registros encontrados</span>
            </div>
            
            {resultados.length === 0 ? (
              <div className="bg-theme-card border border-theme rounded-xl p-8 text-center">
                <Search className="w-12 h-12 text-theme-muted mx-auto mb-4" />
                <p className="text-theme-secondary">No se encontraron registros con los criterios de búsqueda</p>
              </div>
            ) : (
              <div className="space-y-3">
                {resultados.map((resultado) => (
                  <motion.div
                    key={resultado.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-theme-card border border-theme rounded-xl p-4 hover:border-accent/50 transition-colors"
                  >
                    <div className="flex items-start gap-4">
                      <div className={`mt-1 p-2 rounded-lg ${getTipoColor(resultado.tipo)}`}>
                        {getTipoIcon(resultado.tipo)}
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h4 className="font-semibold text-theme-primary">
                            {resultado.nombre} {resultado.primerApellido} {resultado.segundoApellido}
                            {resultado.esposa && resultado.esposa}
                            {resultado.esposo && resultado.esposo}
                          </h4>
                          <span className={`px-2 py-0.5 text-xs rounded-full ${getTipoColor(resultado.tipo)}`}>
                            {getTipoLabel(resultado.tipo)}
                          </span>
                        </div>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          {resultado.fechaNacimiento && (
                            <div>
                              <p className="text-theme-muted">Fecha nacimiento</p>
                              <p className="text-theme-primary">{resultado.fechaNacimiento}</p>
                            </div>
                          )}
                          {resultado.fechaDefuncion && (
                            <div>
                              <p className="text-theme-muted">Fecha defunción</p>
                              <p className="text-theme-primary">{resultado.fechaDefuncion}</p>
                            </div>
                          )}
                          {resultado.fechaMatrimonio && (
                            <div>
                              <p className="text-theme-muted">Fecha matrimonio</p>
                              <p className="text-theme-primary">{resultado.fechaMatrimonio}</p>
                            </div>
                          )}
                          {resultado.lugar && (
                            <div>
                              <p className="text-theme-muted">Lugar</p>
                              <p className="text-theme-primary">{resultado.lugar}</p>
                            </div>
                          )}
                          {resultado.dni && (
                            <div>
                              <p className="text-theme-muted">DNI/NIE</p>
                              <p className="text-theme-primary">{resultado.dni}</p>
                            </div>
                          )}
                          {resultado.registro && (
                            <div>
                              <p className="text-theme-muted">Registro</p>
                              <p className="text-theme-primary">{resultado.registro}</p>
                            </div>
                          )}
                          {resultado.numeroTomo && (
                            <div>
                              <p className="text-theme-muted">Tomo</p>
                              <p className="text-theme-primary">{resultado.numeroTomo}</p>
                            </div>
                          )}
                          {resultado.anno && (
                            <div>
                              <p className="text-theme-muted">Año</p>
                              <p className="text-theme-primary">{resultado.anno}</p>
                            </div>
                          )}
                        </div>
                        
                        {(resultado.madre || resultado.padre || resultado.esposa || resultado.esposo) && (
                          <div className="mt-3 pt-3 border-t border-theme">
                            <div className="flex flex-wrap gap-4 text-sm">
                              {resultado.madre && (
                                <div className="flex items-center gap-2">
                                  <Users className="w-4 h-4 text-pink-400" />
                                  <span className="text-theme-secondary">Madre:</span>
                                  <span className="text-theme-primary">{resultado.madre}</span>
                                </div>
                              )}
                              {resultado.padre && (
                                <div className="flex items-center gap-2">
                                  <Users className="w-4 h-4 text-blue-400" />
                                  <span className="text-theme-secondary">Padre:</span>
                                  <span className="text-theme-primary">{resultado.padre}</span>
                                </div>
                              )}
                              {resultado.esposa && (
                                <div className="flex items-center gap-2">
                                  <Heart className="w-4 h-4 text-pink-400" />
                                  <span className="text-theme-secondary">Cónyuge:</span>
                                  <span className="text-theme-primary">{resultado.esposa}</span>
                                </div>
                              )}
                              {resultado.esposo && (
                                <div className="flex items-center gap-2">
                                  <Heart className="w-4 h-4 text-blue-400" />
                                  <span className="text-theme-secondary">Cónyuge:</span>
                                  <span className="text-theme-primary">{resultado.esposo}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                      
                      <div className="flex gap-2">
                        <button className="p-2 text-theme-muted hover:text-theme-primary hover:bg-theme-tertiary rounded-lg">
                          <FileText className="w-4 h-4" />
                        </button>
                        <button className="p-2 text-theme-muted hover:text-theme-primary hover:bg-theme-tertiary rounded-lg">
                          <Download className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
