// M11 - IA Legal: Resultados de Búsqueda
// Visualización detallada de resultados de búsqueda semántica

import { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Search, ArrowLeft, Filter, Download, ExternalLink, Bookmark,
  Share2, FileText, BookOpen, Scale, Calendar, ChevronDown,
  ChevronUp, Quote, Copy, CheckCircle2
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Button } from '@/components/ui/Button';

// Datos mock de resultados detallados
const resultadosMock = [
  {
    id: '1',
    tipo: 'jurisprudencia',
    titulo: 'STS 234/2024 - Despido improcedente',
    referencia: 'STS (Sala de lo Social) 15/02/2024, rec. 1234/2023',
    contenidoCompleto: `FUNDAMENTOS DE DERECHO

PRIMERO.- La cuestión controvertida en el presente recurso de casación versa sobre la procedencia del despido disciplinario de la demandante...

La Sala, tras el pertinente análisis, considera que el despido procede sin lugar a la indemnización de 33 días por año trabajado...

La sentencia recurrida, en consonancia con la doctrina jurisprudencial de esta Sala, ha interpretado correctamente los artículos 54 y 56 del Estatuto de los Trabajadores...`,
    extracto: 'El despido disciplinario debe notificarse por escrito y la carta debe contener los hechos que fundamentan la decisión...',
    relevancia: 95,
    fuente: 'Tribunal Supremo',
    fecha: '2024-02-15',
    tribunal: 'STS - Sala de lo Social',
    ponente: 'D. Juan García Martínez',
    votacion: 'Unanimidad',
    antecedentes: ['STS 123/2023', 'STS 456/2022'],
    citas: 45,
    url: 'https://www.poderjudicial.es',
    temas: ['despido', 'disciplinario', 'notificación', 'trabajador']
  },
  {
    id: '2',
    tipo: 'legislacion',
    titulo: 'Estatuto de los Trabajadores - Artículo 56',
    referencia: 'Real Decreto Legislativo 2/2015, de 23 de octubre',
    contenidoCompleto: `Artículo 56. Extinción del contrato.

1. El contrato de trabajo podrá extinguirse por alguna de las causas siguientes:

a) Por voluntad del trabajador, dimisión o abandono.
b) Por voluntad del empresario, con justa causa o por causas objetivas.
c) Por expiración del tiempo convenido o realización de la obra o servicio objeto del contrato.
d) Por fallecimiento, jubilación o incapacidad total y permanente del trabajador.
e) Por fallecimiento, jubilación o incapacidad del empresario individual.`,
    extracto: '1. El contrato de trabajo podrá concertarse por tiempo indefinido o por duración determinada...',
    relevancia: 88,
    fuente: 'BOE',
    fecha: '2015-10-23',
    boeNumero: 'A12345',
    seccion: 'Disposiciones generales',
    vigencia: 'Vigente',
    derogaciones: [],
    url: 'https://boe.es',
    temas: ['contrato', 'trabajo', 'extinción', 'legislación']
  },
  {
    id: '3',
    tipo: 'doctrina',
    titulo: 'Análisis de la jurisprudencia sobre despido disciplinario',
    referencia: 'Revista de Derecho del Trabajo, nº 234, 2023',
    contenidoCompleto: `1. INTRODUCCIÓN

La evolución jurisprudencial en materia de despido ha consolidado determinados criterios interpretativos que merecen un análisis detallado...

2. PRINCIPIOS RECTORES

El Tribunal Supremo ha venido perfilando una doctrina coherente respecto a los requisitos formales y sustanciales del despido disciplinario...`,
    extracto: 'La evolución jurisprudencial en materia de despido ha consolidado determinados criterios interpretativos...',
    relevancia: 82,
    fuente: 'Revista Doctrinal',
    fecha: '2023-06-10',
    autor: 'Dr. Pedro Sánchez López',
    revista: 'Revista de Derecho del Trabajo',
    volumen: 'XLV',
    paginas: '234-256',
    url: '#',
    temas: ['doctrina', 'jurisprudencia', 'análisis', 'despido']
  },
];

const filtrosAvanzados = {
  tipo: [
    { id: 'jurisprudencia', label: 'Jurisprudencia', count: 45 },
    { id: 'legislacion', label: 'Legislación', count: 23 },
    { id: 'doctrina', label: 'Doctrina', count: 12 },
    { id: 'resoluciones', label: 'Resoluciones', count: 8 },
  ],
  tribunal: [
    { id: 'ts', label: 'Tribunal Supremo', count: 28 },
    { id: 'an', label: 'Audiencia Nacional', count: 15 },
    { id: 'tsj-mad', label: 'TSJ Madrid', count: 22 },
    { id: 'tsj-bcn', label: 'TSJ Barcelona', count: 18 },
  ],
  ano: [
    { id: '2024', label: '2024', count: 12 },
    { id: '2023', label: '2023', count: 45 },
    { id: '2022', label: '2022', count: 38 },
    { id: '2021', label: '2021', count: 29 },
  ],
};

export default function ResultadosBusqueda() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  
  const [resultados, setResultados] = useState(resultadosMock);
  const [resultadoExpandido, setResultadoExpandido] = useState<string | null>(null);
  const [filtrosActivos, setFiltrosActivos] = useState<{
    tipo: string[];
    tribunal: string[];
    ano: string[];
  }>({
    tipo: [],
    tribunal: [],
    ano: [],
  });
  const [copiado, setCopiado] = useState<string | null>(null);

  const toggleFiltro = (categoria: keyof typeof filtrosActivos, valor: string) => {
    setFiltrosActivos(prev => {
      const nuevos = { ...prev };
      if (nuevos[categoria].includes(valor)) {
        nuevos[categoria] = nuevos[categoria].filter(v => v !== valor);
      } else {
        nuevos[categoria] = [...nuevos[categoria], valor];
      }
      return nuevos;
    });
  };

  const copiarReferencia = (id: string, referencia: string) => {
    navigator.clipboard.writeText(referencia);
    setCopiado(id);
    setTimeout(() => setCopiado(null), 2000);
  };

  const getTipoIcon = (tipo: string) => {
    switch (tipo) {
      case 'jurisprudencia': return <Scale className="w-5 h-5" />;
      case 'legislacion': return <BookOpen className="w-5 h-5" />;
      case 'doctrina': return <FileText className="w-5 h-5" />;
      default: return <FileText className="w-5 h-5" />;
    }
  };

  const getTipoColor = (tipo: string) => {
    switch (tipo) {
      case 'jurisprudencia': return 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20';
      case 'legislacion': return 'text-blue-400 bg-blue-400/10 border-blue-400/20';
      case 'doctrina': return 'text-amber-400 bg-amber-400/10 border-amber-400/20';
      default: return 'text-theme-muted bg-theme-tertiary border-theme';
    }
  };

  return (
    <AppLayout title="Resultados de Búsqueda" subtitle={`"${query}"`}>
      <div className="p-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={() => navigate('/ia/busqueda')}
            className="p-2 hover:bg-theme-tertiary rounded-xl transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-theme-secondary" />
          </button>
          
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-theme-muted" />
              <input
                type="text"
                defaultValue={query}
                className="w-full pl-12 pr-4 py-3 bg-theme-card border border-theme rounded-xl text-theme-primary focus:outline-none focus:border-accent"
              />
            </div>
          </div>
          
          <Button variant="secondary" className="flex items-center gap-2">
            <Filter className="w-4 h-4" />
            Filtros
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar de filtros */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-theme-card border border-theme rounded-xl p-4">
              <h3 className="font-semibold text-theme-primary mb-4 flex items-center gap-2">
                <Filter className="w-4 h-4" />
                Filtros
              </h3>

              {/* Filtro por tipo */}
              <div className="mb-6">
                <h4 className="text-sm font-medium text-theme-secondary mb-3">Tipo de documento</h4>
                <div className="space-y-2">
                  {filtrosAvanzados.tipo.map((item) => (
                    <label key={item.id} className="flex items-center gap-2 cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={filtrosActivos.tipo.includes(item.id)}
                        onChange={() => toggleFiltro('tipo', item.id)}
                        className="w-4 h-4 rounded border-theme bg-theme-tertiary text-accent focus:ring-accent"
                      />
                      <span className="text-sm text-theme-secondary group-hover:text-theme-primary transition-colors">
                        {item.label}
                      </span>
                      <span className="text-xs text-theme-muted ml-auto">{item.count}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Filtro por tribunal */}
              <div className="mb-6">
                <h4 className="text-sm font-medium text-theme-secondary mb-3">Tribunal</h4>
                <div className="space-y-2">
                  {filtrosAvanzados.tribunal.map((item) => (
                    <label key={item.id} className="flex items-center gap-2 cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={filtrosActivos.tribunal.includes(item.id)}
                        onChange={() => toggleFiltro('tribunal', item.id)}
                        className="w-4 h-4 rounded border-theme bg-theme-tertiary text-accent focus:ring-accent"
                      />
                      <span className="text-sm text-theme-secondary group-hover:text-theme-primary transition-colors">
                        {item.label}
                      </span>
                      <span className="text-xs text-theme-muted ml-auto">{item.count}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Filtro por año */}
              <div>
                <h4 className="text-sm font-medium text-theme-secondary mb-3">Año</h4>
                <div className="space-y-2">
                  {filtrosAvanzados.ano.map((item) => (
                    <label key={item.id} className="flex items-center gap-2 cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={filtrosActivos.ano.includes(item.id)}
                        onChange={() => toggleFiltro('ano', item.id)}
                        className="w-4 h-4 rounded border-theme bg-theme-tertiary text-accent focus:ring-accent"
                      />
                      <span className="text-sm text-theme-secondary group-hover:text-theme-primary transition-colors">
                        {item.label}
                      </span>
                      <span className="text-xs text-theme-muted ml-auto">{item.count}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Resultados */}
          <div className="lg:col-span-3 space-y-4">
            <div className="flex items-center justify-between mb-4">
              <p className="text-theme-secondary">
                {resultados.length} resultados encontrados
              </p>
              <select className="px-3 py-2 bg-theme-card border border-theme rounded-xl text-sm text-theme-primary">
                <option>Relevancia</option>
                <option>Fecha (más reciente)</option>
                <option>Fecha (más antigua)</option>
              </select>
            </div>

            {resultados.map((resultado, index) => (
              <motion.div
                key={resultado.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-theme-card border border-theme rounded-xl overflow-hidden"
              >
                <div className="p-5"
                >
                  <div className="flex items-start gap-4"
                  >
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${getTipoColor(resultado.tipo)}`}
                    >
                      {getTipoIcon(resultado.tipo)}
                    </div>

                    <div className="flex-1 min-w-0"
                    >
                      <div className="flex items-start justify-between gap-4"
                      >
                        <div>
                          <h3 className="font-semibold text-theme-primary text-lg">{resultado.titulo}</h3>
                          <p className="text-sm text-theme-muted mt-1">{resultado.referencia}</p>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0"
                        >
                          <span className={`px-3 py-1 text-sm font-medium rounded-full ${
                            resultado.relevancia >= 90 
                              ? 'text-emerald-400 bg-emerald-400/10' 
                              : resultado.relevancia >= 70 
                                ? 'text-blue-400 bg-blue-400/10' 
                                : 'text-amber-400 bg-amber-400/10'
                          }`}>
                            {resultado.relevancia}% relevancia
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 mt-3 text-sm text-theme-muted"
                      >
                        <span className="flex items-center gap-1">
                          <BookOpen className="w-4 h-4" />
                          {resultado.fuente}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          {resultado.fecha}
                        </span>
                      </div>

                      <p className="text-theme-secondary mt-3 line-clamp-3">
                        {resultado.extracto}
                      </p>

                      {/* Tags */}
                      <div className="flex flex-wrap gap-2 mt-3"
                      >
                        {resultado.temas.map((tema) => (
                          <span key={tema} className="px-2 py-1 text-xs bg-theme-tertiary text-theme-secondary rounded-lg">
                            {tema}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Acciones */}
                  <div className="flex items-center justify-between mt-4 pt-4 border-t border-theme"
                  >
                    <div className="flex items-center gap-2"
                    >
                      <button
                        onClick={() => setResultadoExpandido(resultadoExpandido === resultado.id ? null : resultado.id)}
                        className="px-4 py-2 text-sm text-theme-secondary hover:text-theme-primary hover:bg-theme-tertiary rounded-xl flex items-center gap-2 transition-colors"
                      >
                        {resultadoExpandido === resultado.id ? (
                          <><ChevronUp className="w-4 h-4" /> Ver menos</>
                        ) : (
                          <><ChevronDown className="w-4 h-4" /> Ver más</>
                        )}
                      </button>

                      <button
                        onClick={() => copiarReferencia(resultado.id, resultado.referencia)}
                        className="px-4 py-2 text-sm text-theme-secondary hover:text-theme-primary hover:bg-theme-tertiary rounded-xl flex items-center gap-2 transition-colors"
                      >
                        {copiado === resultado.id ? (
                          <><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Copiado</>
                        ) : (
                          <><Copy className="w-4 h-4" /> Copiar referencia</>
                        )}
                      </button>
                    </div>

                    <div className="flex items-center gap-2"
                    >
                      <button className="p-2 text-theme-muted hover:text-accent hover:bg-accent/10 rounded-xl transition-colors"
                        title="Guardar"
                      >
                        <Bookmark className="w-4 h-4" />
                      </button>
                      <button className="p-2 text-theme-muted hover:text-theme-primary hover:bg-theme-tertiary rounded-xl transition-colors"
                        title="Compartir"
                      >
                        <Share2 className="w-4 h-4" />
                      </button>
                      <a
                        href={resultado.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2 text-sm text-accent hover:bg-accent/10 rounded-xl flex items-center gap-2 transition-colors"
                      >
                        <ExternalLink className="w-4 h-4" />
                        Ver original
                      </a>
                    </div>
                  </div>

                  {/* Contenido expandido */}
                  {resultadoExpandido === resultado.id && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mt-4 pt-4 border-t border-theme"
                    >
                      <pre className="whitespace-pre-wrap text-sm text-theme-secondary font-mono bg-theme-tertiary p-4 rounded-xl">
                        {resultado.contenidoCompleto}
                      </pre>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
