import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, Filter, Star, Download, ExternalLink, CheckCircle,
  AlertTriangle, Info, Loader2, Grid, List, Sparkles,
  TrendingUp, Clock, Shield, Zap, Package, ChevronRight,
  X, RefreshCw, Settings
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { marketplaceService, type IntegracionMarketplace, type CategoriaIntegracion } from '@/services/marketplaceService';
import IntegracionDetail from './IntegracionDetail';

export default function Marketplace() {
  const [integraciones, setIntegraciones] = useState<IntegracionMarketplace[]>([]);
  const [categorias, setCategorias] = useState<CategoriaIntegracion[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoria, setSelectedCategoria] = useState<CategoriaIntegracion | 'all'>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedIntegracion, setSelectedIntegracion] = useState<IntegracionMarketplace | null>(null);
  const [showDetail, setShowDetail] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'error' } | null>(null);
  const [instalando, setInstalando] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [catalogo, cats] = await Promise.all([
        marketplaceService.getCatalogo(),
        marketplaceService.getCategorias(),
      ]);
      setIntegraciones(catalogo.integraciones);
      setCategorias(cats);
    } catch (error) {
      console.error('Error cargando marketplace:', error);
      showToast('Error al cargar el marketplace', 'error');
    } finally {
      setLoading(false);
    }
  };

  const showToast = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleInstalar = async (integracion: IntegracionMarketplace) => {
    setInstalando(integracion.id);
    try {
      await marketplaceService.instalarIntegracion(integracion.id);
      showToast(`${integracion.nombre} instalada correctamente`);
      await loadData();
    } catch (error) {
      showToast('Error al instalar integración', 'error');
    } finally {
      setInstalando(null);
    }
  };

  const filteredIntegraciones = integraciones.filter(integracion => {
    const matchesSearch = 
      integracion.nombre.toLowerCase().includes(searchQuery.toLowerCase()) ||
      integracion.descripcion.toLowerCase().includes(searchQuery.toLowerCase()) ||
      integracion.etiquetas.some(e => e.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategoria = selectedCategoria === 'all' || integracion.categoria === selectedCategoria;
    return matchesSearch && matchesCategoria;
  });

  const getCategoriaLabel = (categoria: string) => {
    const labels: Record<string, string> = {
      productividad: 'Productividad',
      comunicacion: 'Comunicación',
      almacenamiento: 'Almacenamiento',
      facturacion: 'Facturación',
      crm: 'CRM',
      legal: 'Legal',
      contabilidad: 'Contabilidad',
      recursos_humanos: 'Recursos Humanos',
      notificaciones: 'Notificaciones',
      analitica: 'Analítica',
      seguridad: 'Seguridad',
      personalizada: 'Personalizada',
    };
    return labels[categoria] || categoria;
  };

  const getCategoriaIcon = (categoria: string) => {
    const icons: Record<string, string> = {
      productividad: '📊',
      comunicacion: '💬',
      almacenamiento: '💾',
      facturacion: '💰',
      crm: '👥',
      legal: '⚖️',
      contabilidad: '📑',
      recursos_humanos: '🤝',
      notificaciones: '🔔',
      analitica: '📈',
      seguridad: '🔒',
      personalizada: '⚙️',
    };
    return icons[categoria] || '📦';
  };

  return (
    <AppLayout
      title="Marketplace"
      subtitle="Descubre y gestiona integraciones para tu bufete"
      headerActions={
        <button
          onClick={loadData}
          className="flex items-center gap-2 px-4 py-2 bg-slate-800 text-white font-medium rounded-xl hover:bg-slate-700 transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          <span className="hidden lg:inline">Actualizar</span>
        </button>
      }
    >
      <main className="flex-1 overflow-y-auto p-6 lg:p-8">
        {/* Header con búsqueda y filtros */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex flex-col lg:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
              <input
                type="text"
                placeholder="Buscar integraciones..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-slate-900/60 border border-slate-800 rounded-2xl text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>
            
            <div className="flex gap-3">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-3 rounded-xl transition-colors ${
                  viewMode === 'grid' 
                    ? 'bg-blue-500 text-white' 
                    : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <Grid className="w-5 h-5" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-3 rounded-xl transition-colors ${
                  viewMode === 'list' 
                    ? 'bg-blue-500 text-white' 
                    : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <List className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Categorías */}
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            <button
              onClick={() => setSelectedCategoria('all')}
              className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${
                selectedCategoria === 'all'
                  ? 'bg-blue-500 text-white'
                  : 'bg-slate-800/50 text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              Todas
            </button>
            {categorias.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategoria(cat)}
                className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${
                  selectedCategoria === cat
                    ? 'bg-blue-500 text-white'
                    : 'bg-slate-800/50 text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                <span className="mr-2">{getCategoriaIcon(cat)}</span>
                {getCategoriaLabel(cat)}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Contenido */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <Loader2 className="w-12 h-12 animate-spin mx-auto text-blue-500 mb-4" />
              <p className="text-slate-400">Cargando marketplace...</p>
            </div>
          </div>
        ) : filteredIntegraciones.length === 0 ? (
          <div className="text-center py-20">
            <Package className="w-16 h-16 mx-auto text-slate-600 mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">No se encontraron integraciones</h3>
            <p className="text-slate-400">Prueba con otros términos de búsqueda o categorías</p>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredIntegraciones.map((integracion, index) => (
              <motion.div
                key={integracion.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="group bg-slate-900/60 border border-slate-800 rounded-2xl p-6 hover:border-blue-500/30 transition-all cursor-pointer"
                onClick={() => {
                  setSelectedIntegracion(integracion);
                  setShowDetail(true);
                }}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-xl bg-slate-800 flex items-center justify-center overflow-hidden">
                      {integracion.icono ? (
                        <img 
                          src={integracion.icono} 
                          alt={integracion.nombre}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = 'https://via.placeholder.com/56';
                          }}
                        />
                      ) : (
                        <Package className="w-7 h-7 text-slate-500" />
                      )}
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-white group-hover:text-blue-400 transition-colors">
                        {integracion.nombre}
                      </h3>
                      <p className="text-sm text-slate-500">{integracion.proveedor.nombre}</p>
                    </div>
                  </div>
                  
                  {integracion.destacado && (
                    <div className="p-2 bg-amber-500/10 rounded-lg">
                      <Sparkles className="w-4 h-4 text-amber-500" />
                    </div>
                  )}
                </div>

                <p className="text-slate-400 text-sm mb-4 line-clamp-2">
                  {integracion.descripcionCorta}
                </p>

                <div className="flex items-center gap-4 mb-4">
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                    <span className="text-sm text-white font-medium">{integracion.valoraciones.promedio}</span>
                    <span className="text-xs text-slate-500">({integracion.estadisticas.reseñas})</span>
                  </div>
                  
                  <div className="flex items-center gap-1">
                    <Download className="w-4 h-4 text-slate-500" />
                    <span className="text-sm text-slate-400">{integracion.estadisticas.instalaciones.toLocaleString()}</span>
                  </div>
                  
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    integracion.precios.some(p => p.tipo === 'free')
                      ? 'bg-emerald-500/10 text-emerald-400'
                      : 'bg-blue-500/10 text-blue-400'
                  }`}>
                    {integracion.precios.some(p => p.tipo === 'free') ? 'Gratis' : 'Premium'}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2 mb-4">
                  {integracion.etiquetas.slice(0, 3).map((tag) => (
                    <span 
                      key={tag}
                      className="px-2 py-1 text-xs bg-slate-800 text-slate-400 rounded-full"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleInstalar(integracion);
                  }}
                  disabled={instalando === integracion.id}
                  className="w-full py-2.5 bg-blue-500 hover:bg-blue-400 text-white font-medium rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {instalando === integracion.id ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Instalando...
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4" />
                      Instalar
                    </>
                  )}
                </button>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredIntegraciones.map((integracion, index) => (
              <motion.div
                key={integracion.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="group bg-slate-900/60 border border-slate-800 rounded-2xl p-4 hover:border-blue-500/30 transition-all cursor-pointer flex items-center gap-4"
                onClick={() => {
                  setSelectedIntegracion(integracion);
                  setShowDetail(true);
                }}
              >
                <div className="w-16 h-16 rounded-xl bg-slate-800 flex items-center justify-center overflow-hidden flex-shrink-0">
                  {integracion.icono ? (
                    <img 
                      src={integracion.icono} 
                      alt={integracion.nombre}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://via.placeholder.com/64';
                      }}
                    />
                  ) : (
                    <Package className="w-8 h-8 text-slate-500" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-lg font-semibold text-white group-hover:text-blue-400 transition-colors">
                      {integracion.nombre}
                    </h3>
                    {integracion.destacado && (
                      <Sparkles className="w-4 h-4 text-amber-500" />
                    )}
                    {integracion.oficial && (
                      <Shield className="w-4 h-4 text-emerald-500" />
                    )}
                  </div>
                  <p className="text-sm text-slate-400 truncate">{integracion.descripcionCorta}</p>
                  
                  <div className="flex items-center gap-4 mt-2">
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                      <span className="text-sm text-white">{integracion.valoraciones.promedio}</span>
                    </div>
                    <span className="text-slate-600">•</span>
                    <span className="text-sm text-slate-400">{integracion.proveedor.nombre}</span>
                    <span className="text-slate-600">•</span>
                    <span className={`text-sm ${
                      integracion.precios.some(p => p.tipo === 'free')
                        ? 'text-emerald-400'
                        : 'text-blue-400'
                    }`}>
                      {integracion.precios.some(p => p.tipo === 'free') ? 'Gratis' : 'Premium'}
                    </span>
                  </div>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleInstalar(integracion);
                  }}
                  disabled={instalando === integracion.id}
                  className="px-6 py-2.5 bg-blue-500 hover:bg-blue-400 text-white font-medium rounded-xl transition-colors flex items-center gap-2 disabled:opacity-50 flex-shrink-0"
                >
                  {instalando === integracion.id ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <Download className="w-4 h-4" />
                      Instalar
                    </>
                  )}
                </button>
              </motion.div>
            ))}
          </div>
        )}
      </main>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className={`fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl shadow-lg flex items-center gap-3 ${
              toast.type === 'success' ? 'bg-emerald-500' : 
              toast.type === 'error' ? 'bg-red-500' : 'bg-blue-500'
            } text-slate-950 font-medium`}
          >
            {toast.type === 'success' ? <CheckCircle className="w-5 h-5" /> : 
             toast.type === 'error' ? <AlertTriangle className="w-5 h-5" /> : 
             <Info className="w-5 h-5" />}
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Detail Modal */}
      <IntegracionDetail 
        integracion={selectedIntegracion}
        isOpen={showDetail}
        onClose={() => {
          setShowDetail(false);
          setSelectedIntegracion(null);
        }}
      />
    </AppLayout>
  );
}
