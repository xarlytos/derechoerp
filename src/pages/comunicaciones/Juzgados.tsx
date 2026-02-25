import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Building2, Send, Search, MapPin, Phone, Mail,
  ChevronRight, Plus, Loader2, Filter
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { juzgadosService, type Juzgado } from '@/services';
import { useToast } from '@/hooks/useToast';

export default function Juzgados() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  
  const [juzgados, setJuzgados] = useState<Juzgado[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [ciudades, setCiudades] = useState<string[]>([]);
  const [tipos, setTipos] = useState<string[]>([]);
  const [filtroCiudad, setFiltroCiudad] = useState('');
  const [filtroTipo, setFiltroTipo] = useState('');

  useEffect(() => {
    cargarJuzgados();
    cargarFiltros();
  }, []);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      cargarJuzgados();
    }, 300);
    return () => clearTimeout(timeoutId);
  }, [searchTerm, filtroCiudad, filtroTipo]);

  const cargarJuzgados = async () => {
    try {
      setLoading(true);
      const response = await juzgadosService.getJuzgados({
        page: 1,
        limit: 50,
        search: searchTerm || undefined,
        ciudad: filtroCiudad || undefined,
        tipo: filtroTipo || undefined,
      });
      setJuzgados(response.data);
    } catch (error) {
      console.error('Error al cargar juzgados:', error);
      showToast('Error al cargar juzgados', 'error');
    } finally {
      setLoading(false);
    }
  };

  const cargarFiltros = async () => {
    try {
      const [ciudadesRes, tiposRes] = await Promise.all([
        juzgadosService.getCiudades(),
        juzgadosService.getTipos(),
      ]);
      setCiudades(ciudadesRes.data);
      setTipos(tiposRes.data);
    } catch (error) {
      console.error('Error al cargar filtros:', error);
    }
  };

  const headerActions = (
    <div className="flex items-center gap-2">
      <button
        onClick={() => navigate('/comunicaciones/juzgados/nueva-comunicacion')}
        className="flex items-center gap-2 px-4 py-2 bg-accent text-slate-950 font-medium rounded-xl hover:bg-accent-hover transition-colors"
      >
        <Send className="w-4 h-4" />
        <span className="hidden sm:inline">Nueva Comunicación</span>
      </button>
    </div>
  );

  return (
    <AppLayout title="Juzgados" subtitle="Comunicación con juzgados y tribunales" headerActions={headerActions}>
      <div className="p-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-theme-primary mb-2">Juzgados y Tribunales</h1>
          <p className="text-theme-secondary">Gestión de comunicaciones con tribunales</p>
        </div>

        {/* Filtros */}
        <div className="mb-6 bg-theme-secondary border border-theme rounded-2xl p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-theme-tertiary" />
              <input
                type="text"
                placeholder="Buscar juzgado..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-theme-tertiary border border-theme rounded-xl text-theme-primary placeholder:text-theme-tertiary focus:outline-none focus:border-accent"
              />
            </div>
            
            <div className="flex gap-2">
              <select
                value={filtroCiudad}
                onChange={(e) => setFiltroCiudad(e.target.value)}
                className="px-4 py-2.5 bg-theme-tertiary border border-theme rounded-xl text-theme-primary"
              >
                <option value="">Todas las ciudades</option>
                {ciudades.map(ciudad => (
                  <option key={ciudad} value={ciudad}>{ciudad}</option>
                ))}
              </select>
              
              <select
                value={filtroTipo}
                onChange={(e) => setFiltroTipo(e.target.value)}
                className="px-4 py-2.5 bg-theme-tertiary border border-theme rounded-xl text-theme-primary"
              >
                <option value="">Todos los tipos</option>
                {tipos.map(tipo => (
                  <option key={tipo} value={tipo}>{tipo}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Lista de juzgados */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {loading ? (
            <div className="col-span-full flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-accent" />
            </div>
          ) : juzgados.length === 0 ? (
            <div className="col-span-full text-center py-12 bg-theme-secondary border border-theme rounded-2xl">
              <Building2 className="w-12 h-12 text-theme-tertiary mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-theme-primary mb-2">No se encontraron juzgados</h3>
              <p className="text-theme-secondary">Intenta con otros términos de búsqueda</p>
            </div>
          ) : (
            juzgados.map((juzgado) => (
              <motion.div
                key={juzgado.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                onClick={() => navigate(`/comunicaciones/juzgados/${juzgado.id}`)}
                className="bg-theme-secondary border border-theme rounded-xl p-4 hover:border-accent/50 transition-colors cursor-pointer group"
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-theme-tertiary rounded-xl flex items-center justify-center flex-shrink-0"
                  >
                    <Building2 className="w-6 h-6 text-accent" />
                  </div>
                  
                  <div className="flex-1 min-w-0"
                  >
                    <h3 className="font-medium text-theme-primary truncate group-hover:text-accent transition-colors">
                      {juzgado.nombre}
                    </h3>
                    
                    <p className="text-sm text-theme-secondary">
                      {juzgado.ciudad} • {juzgado.tipo}
                    </p>
                    
                    {juzgado.direccion && (
                      <p className="text-xs text-theme-tertiary mt-1 flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {juzgado.direccion}
                      </p>
                    )}
                    
                    <div className="flex items-center gap-3 mt-3">
                      {juzgado.telefono && (
                        <a 
                          href={`tel:${juzgado.telefono}`}
                          onClick={(e) => e.stopPropagation()}
                          className="flex items-center gap-1 text-xs text-theme-secondary hover:text-accent"
                        >
                          <Phone className="w-3 h-3" />
                          {juzgado.telefono}
                        </a>
                      )}
                      
                      {juzgado.email && (
                        <a 
                          href={`mailto:${juzgado.email}`}
                          onClick={(e) => e.stopPropagation()}
                          className="flex items-center gap-1 text-xs text-theme-secondary hover:text-accent"
                        >
                          <Mail className="w-3 h-3" />
                          Email
                        </a>
                      )}
                    </div>
                    
                    <div className="flex items-center justify-between mt-3 pt-3 border-t border-theme">
                      <span className="text-xs text-theme-secondary">
                        {juzgado._count.comunicaciones} comunicaciones
                      </span>
                      <ChevronRight className="w-4 h-4 text-theme-tertiary group-hover:text-accent transition-colors" />
                    </div>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </AppLayout>
  );
}
