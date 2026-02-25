/**
 * Página de Jurisprudencia
 * 
 * Vista unificada de búsqueda de jurisprudencia (BOE + CENDOJ)
 */

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Gavel,
  Scale,
  BookOpen,
  Search,
  ChevronRight,
  ArrowRight,
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { useNavigate } from 'react-router-dom';

export default function Jurisprudencia() {
  const navigate = useNavigate();
  const [busqueda, setBusqueda] = useState('');

  const handleBuscar = (e: React.FormEvent) => {
    e.preventDefault();
    // Navegar a la búsqueda con el término
    navigate(`/biblioteca/legislacion?search=${encodeURIComponent(busqueda)}`);
  };

  const opcionesBusqueda = [
    {
      id: 'boe',
      titulo: 'BOE - Boletín Oficial del Estado',
      descripcion: 'Busca en la legislación oficial publicada en el Boletín Oficial del Estado. Incluye leyes, reales decretos, órdenes ministeriales y disposiciones generales.',
      icon: BookOpen,
      color: 'emerald',
      ruta: '/biblioteca/legislacion/boe',
      stats: '10,000+ documentos',
    },
    {
      id: 'cendoj',
      titulo: 'CENDOJ - Jurisprudencia',
      descripcion: 'Consulta la base de datos del Centro de Documentación Judicial. Accede a sentencias del Tribunal Supremo, Audiencia Nacional, Tribunales Superiores y más.',
      icon: Scale,
      color: 'rose',
      ruta: '/biblioteca/legislacion/cendoj',
      stats: '500,000+ resoluciones',
    },
    {
      id: 'unificada',
      titulo: 'Búsqueda Unificada',
      descripcion: 'Realiza búsquedas simultáneas en todas las fuentes de legislación y jurisprudencia disponibles en el sistema.',
      icon: Gavel,
      color: 'amber',
      ruta: '/biblioteca/legislacion',
      stats: 'Búsqueda avanzada',
    },
  ];

  const getColorClasses = (color: string) => {
    const classes: Record<string, { bg: string; text: string; border: string; hover: string }> = {
      emerald: {
        bg: 'bg-emerald-500/10',
        text: 'text-emerald-400',
        border: 'border-emerald-500/30',
        hover: 'hover:border-emerald-500/60 hover:bg-emerald-500/20',
      },
      rose: {
        bg: 'bg-rose-500/10',
        text: 'text-rose-400',
        border: 'border-rose-500/30',
        hover: 'hover:border-rose-500/60 hover:bg-rose-500/20',
      },
      amber: {
        bg: 'bg-amber-500/10',
        text: 'text-amber-400',
        border: 'border-amber-500/30',
        hover: 'hover:border-amber-500/60 hover:bg-amber-500/20',
      },
    };
    return classes[color] || classes.emerald;
  };

  return (
    <AppLayout title="Jurisprudencia y Legislación">
      <div className="min-h-screen bg-theme-primary">
        {/* Hero Section */}
        <div className="px-6 py-12 border-b border-theme bg-gradient-to-br from-theme-secondary to-theme-primary">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-amber-500/10 border border-amber-500/30 rounded-full text-amber-400 text-sm mb-6">
              <Gavel className="w-4 h-4" />
              Biblioteca Legal
            </div>
            
            <h1 className="text-4xl font-bold text-theme-primary mb-4">
              Jurisprudencia y Legislación
            </h1>
            <p className="text-xl text-theme-secondary mb-8 max-w-2xl mx-auto">
              Accede a la legislación vigente y jurisprudencia actualizada. 
              Consulta BOE, CENDOJ y todas las fuentes legales desde un único lugar.
            </p>

            {/* Búsqueda global */}
            <form onSubmit={handleBuscar} className="max-w-2xl mx-auto">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-theme-muted" />
                <input
                  type="text"
                  placeholder="Buscar en legislación y jurisprudencia..."
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 bg-theme-secondary border border-theme rounded-xl text-theme-primary placeholder-theme-muted focus:outline-none focus:border-amber-500 transition-colors text-lg"
                />
                <button
                  type="submit"
                  className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-2 bg-amber-500 text-slate-950 font-medium rounded-lg hover:bg-amber-400 transition-colors"
                >
                  Buscar
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Opciones de búsqueda */}
        <div className="px-6 py-12">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-2xl font-bold text-theme-primary mb-8 text-center">
              Selecciona una fuente de consulta
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {opcionesBusqueda.map((opcion, index) => {
                const colors = getColorClasses(opcion.color);
                const Icon = opcion.icon;

                return (
                  <motion.div
                    key={opcion.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    onClick={() => navigate(opcion.ruta)}
                    className={`p-6 bg-theme-secondary border ${colors.border} rounded-2xl cursor-pointer transition-all ${colors.hover} group`}
                  >
                    <div className={`w-14 h-14 ${colors.bg} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                      <Icon className={`w-7 h-7 ${colors.text}`} />
                    </div>

                    <h3 className="text-xl font-bold text-theme-primary mb-2 group-hover:text-amber-400 transition-colors">
                      {opcion.titulo}
                    </h3>

                    <p className="text-theme-secondary text-sm mb-4 line-clamp-3">
                      {opcion.descripcion}
                    </p>

                    <div className="flex items-center justify-between">
                      <span className={`text-xs ${colors.text} font-medium`}>
                        {opcion.stats}
                      </span>
                      <div className={`flex items-center gap-1 text-sm ${colors.text} opacity-0 group-hover:opacity-100 transition-opacity`}>
                        Acceder
                        <ArrowRight className="w-4 h-4" />
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Sección de códigos destacados */}
        <div className="px-6 py-12 border-t border-theme bg-theme-secondary/30">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-2xl font-bold text-theme-primary mb-8">
              Códigos Destacados
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { nombre: 'Código Civil', articulos: '1,976', fecha: '1889', materia: 'civil' },
                { nombre: 'Código Penal', articulos: '888', fecha: '1995', materia: 'penal' },
                { nombre: 'Ley Procedimiento Civil', articulos: '500+', fecha: '2000', materia: 'procesal' },
                { nombre: 'Ley Enjuiciamiento Criminal', articulos: '900+', fecha: '1882', materia: 'procesal' },
              ].map((codigo, index) => (
                <motion.div
                  key={codigo.nombre}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3 + index * 0.05 }}
                  className="p-4 bg-theme-secondary border border-theme rounded-xl hover:border-amber-500/40 transition-all cursor-pointer group"
                >
                  <h3 className="font-semibold text-theme-primary group-hover:text-amber-400 transition-colors">
                    {codigo.nombre}
                  </h3>
                  <p className="text-sm text-theme-secondary mt-1">
                    {codigo.articulos} artículos · {codigo.fecha}
                  </p>
                  <div className="mt-3 flex items-center text-amber-400 text-sm">
                    <span>Consultar</span>
                    <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* Sección informativa */}
        <div className="px-6 py-12">
          <div className="max-w-4xl mx-auto">
            <div className="p-8 bg-gradient-to-br from-amber-500/10 to-transparent border border-amber-500/30 rounded-2xl">
              <h3 className="text-xl font-bold text-theme-primary mb-4">
                ¿Sabías que...?
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold text-amber-400 mb-2">Actualizaciones diarias</h4>
                  <p className="text-theme-secondary text-sm">
                    El sistema se sincroniza automáticamente con el BOE y CENDOJ para mantener 
                    la base de datos siempre actualizada con las últimas publicaciones.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-amber-400 mb-2">Búsqueda avanzada</h4>
                  <p className="text-theme-secondary text-sm">
                    Utiliza filtros por materia, fecha, tribunal y tipo de documento para 
                    encontrar exactamente lo que necesitas de forma rápida y eficiente.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
