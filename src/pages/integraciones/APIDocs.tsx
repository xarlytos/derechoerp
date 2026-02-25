// M13 - Integraciones: Documentación API
// Documentación completa de la API REST

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Code, BookOpen, ArrowLeft, Copy, CheckCircle, ChevronRight,
  Terminal, Shield, Users, FileText, Calendar, Folder,
  Search, Database, Settings
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { toast } from 'sonner';

interface EndpointDoc {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  path: string;
  description: string;
  auth: boolean;
  params?: { name: string; type: string; required: boolean; description: string }[];
  response?: string;
}

interface SectionDoc {
  id: string;
  title: string;
  icon: React.ReactNode;
  description: string;
  endpoints: EndpointDoc[];
}

const documentation: SectionDoc[] = [
  {
    id: 'auth',
    title: 'Autenticación',
    icon: <Shield className="w-5 h-5" />,
    description: 'Endpoints para autenticación y gestión de sesiones',
    endpoints: [
      {
        method: 'POST',
        path: '/auth/login',
        description: 'Iniciar sesión con email y contraseña',
        auth: false,
        params: [
          { name: 'email', type: 'string', required: true, description: 'Email del usuario' },
          { name: 'password', type: 'string', required: true, description: 'Contraseña' },
        ],
        response: `{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
    "user": { ... }
  }
}`,
      },
      {
        method: 'POST',
        path: '/auth/refresh',
        description: 'Refrescar token de acceso',
        auth: true,
      },
    ],
  },
  {
    id: 'users',
    title: 'Usuarios',
    icon: <Users className="w-5 h-5" />,
    description: 'Gestión de usuarios del sistema',
    endpoints: [
      {
        method: 'GET',
        path: '/usuarios',
        description: 'Listar todos los usuarios',
        auth: true,
      },
      {
        method: 'GET',
        path: '/usuarios/:id',
        description: 'Obtener usuario por ID',
        auth: true,
      },
      {
        method: 'PUT',
        path: '/usuarios/:id',
        description: 'Actualizar usuario',
        auth: true,
      },
    ],
  },
  {
    id: 'expedientes',
    title: 'Expedientes',
    icon: <Folder className="w-5 h-5" />,
    description: 'Gestión de expedientes legales',
    endpoints: [
      {
        method: 'GET',
        path: '/expedientes',
        description: 'Listar expedientes',
        auth: true,
        params: [
          { name: 'page', type: 'number', required: false, description: 'Página de resultados' },
          { name: 'limit', type: 'number', required: false, description: 'Resultados por página' },
        ],
      },
      {
        method: 'POST',
        path: '/expedientes',
        description: 'Crear nuevo expediente',
        auth: true,
      },
      {
        method: 'GET',
        path: '/expedientes/:id',
        description: 'Obtener expediente por ID',
        auth: true,
      },
      {
        method: 'PUT',
        path: '/expedientes/:id',
        description: 'Actualizar expediente',
        auth: true,
      },
      {
        method: 'DELETE',
        path: '/expedientes/:id',
        description: 'Eliminar expediente',
        auth: true,
      },
    ],
  },
  {
    id: 'integraciones',
    title: 'Integraciones',
    icon: <Settings className="w-5 h-5" />,
    description: 'Gestión de integraciones externas',
    endpoints: [
      {
        method: 'GET',
        path: '/integraciones',
        description: 'Listar integraciones del usuario',
        auth: true,
      },
      {
        method: 'POST',
        path: '/integraciones',
        description: 'Crear nueva integración',
        auth: true,
      },
      {
        method: 'POST',
        path: '/integraciones/:id/conectar',
        description: 'Conectar integración',
        auth: true,
      },
      {
        method: 'POST',
        path: '/integraciones/:id/lexnet/comunicaciones',
        description: 'Enviar comunicación a LexNET',
        auth: true,
      },
    ],
  },
];

const getMethodColor = (method: string) => {
  switch (method) {
    case 'GET': return 'text-blue-400 bg-blue-400/10';
    case 'POST': return 'text-emerald-400 bg-emerald-400/10';
    case 'PUT': return 'text-amber-400 bg-amber-400/10';
    case 'DELETE': return 'text-red-400 bg-red-400/10';
    default: return 'text-gray-400 bg-gray-400/10';
  }
};

export default function APIDocs() {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState('auth');
  const [copied, setCopied] = useState<string | null>(null);
  const [expandedEndpoint, setExpandedEndpoint] = useState<string | null>(null);

  const handleCopy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(id);
      toast.success('Copiado al portapapeles');
      setTimeout(() => setCopied(null), 2000);
    } catch (error) {
      toast.error('Error al copiar');
    }
  };

  const activeDoc = documentation.find(d => d.id === activeSection);

  return (
    <AppLayout title="Documentación API" subtitle="Referencia completa de la API REST">
      <div className="p-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={() => navigate('/integraciones/api')}
            className="p-2 hover:bg-theme-tertiary rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-theme-secondary" />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-gray-600 to-gray-800 rounded-xl flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-theme-primary">Documentación API</h1>
              <p className="text-theme-secondary">v1.0.0</p>
            </div>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Sidebar */}
          <div className="lg:w-64 flex-shrink-0">
            <div className="bg-theme-card border border-theme rounded-xl p-4 sticky top-4">
              <h3 className="font-medium text-theme-primary mb-4">Secciones</h3>
              <nav className="space-y-1">
                {documentation.map((section) => (
                  <button
                    key={section.id}
                    onClick={() => setActiveSection(section.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors ${
                      activeSection === section.id
                        ? 'bg-accent/10 text-accent'
                        : 'text-theme-secondary hover:bg-theme-tertiary'
                    }`}
                  >
                    {section.icon}
                    <span className="text-sm">{section.title}</span>
                  </button>
                ))}
              </nav>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1">
            {activeDoc && (
              <motion.div
                key={activeDoc.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <div className="mb-6">
                  <h2 className="text-2xl font-bold text-theme-primary mb-2">{activeDoc.title}</h2>
                  <p className="text-theme-secondary">{activeDoc.description}</p>
                </div>

                {/* Base URL */}
                <div className="bg-theme-card border border-theme rounded-xl p-4 mb-6">
                  <h3 className="font-medium text-theme-primary mb-2">Base URL</h3>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 px-3 py-2 bg-theme-tertiary rounded-lg text-sm font-mono text-theme-primary">
                      http://localhost:3000/api/v1
                    </code>
                    <button
                      onClick={() => handleCopy('http://localhost:3000/api/v1', 'baseurl')}
                      className="p-2 hover:bg-theme-tertiary rounded-lg"
                    >
                      {copied === 'baseurl' ? (
                        <CheckCircle className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Authentication */}
                <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4 mb-6">
                  <h3 className="font-medium text-blue-400 mb-2">Autenticación</h3>
                  <p className="text-sm text-blue-400/80 mb-3">
                    Incluye el token JWT en el header de todas las peticiones:
                  </p>
                  <code className="block px-3 py-2 bg-blue-500/5 rounded-lg text-sm font-mono text-blue-300">
                    Authorization: Bearer {'<token>'}
                  </code>
                </div>

                {/* Endpoints */}
                <div className="space-y-4">
                  <h3 className="font-medium text-theme-primary">Endpoints</h3>
                  
                  {activeDoc.endpoints.map((endpoint, idx) => (
                    <motion.div
                      key={`${endpoint.method}-${endpoint.path}`}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: idx * 0.05 }}
                      className="bg-theme-card border border-theme rounded-xl overflow-hidden"
                    >
                      <button
                        onClick={() => setExpandedEndpoint(
                          expandedEndpoint === `${endpoint.method}-${endpoint.path}` 
                            ? null 
                            : `${endpoint.method}-${endpoint.path}`
                        )}
                        className="w-full flex items-center gap-4 p-4 text-left hover:bg-theme-tertiary/50 transition-colors"
                      >
                        <span className={`px-2 py-1 rounded text-xs font-medium ${getMethodColor(endpoint.method)}`}>
                          {endpoint.method}
                        </span>
                        <code className="flex-1 text-sm font-mono text-theme-primary">
                          {endpoint.path}
                        </code>
                        {endpoint.auth && (
                          <Shield className="w-4 h-4 text-amber-400" title="Requiere autenticación" />
                        )}
                        <ChevronRight className={`w-4 h-4 text-theme-muted transition-transform ${
                          expandedEndpoint === `${endpoint.method}-${endpoint.path}` ? 'rotate-90' : ''
                        }`} />
                      </button>

                      {expandedEndpoint === `${endpoint.method}-${endpoint.path}` && (
                        <div className="border-t border-theme p-4 space-y-4">
                          <p className="text-theme-secondary">{endpoint.description}</p>

                          {endpoint.params && endpoint.params.length > 0 && (
                            <div>
                              <h4 className="text-sm font-medium text-theme-primary mb-2">Parámetros</h4>
                              <div className="bg-theme-tertiary rounded-lg overflow-hidden">
                                <table className="w-full text-sm">
                                  <thead className="bg-theme-border/50">
                                    <tr>
                                      <th className="px-4 py-2 text-left text-theme-secondary">Nombre</th>
                                      <th className="px-4 py-2 text-left text-theme-secondary">Tipo</th>
                                      <th className="px-4 py-2 text-left text-theme-secondary">Requerido</th>
                                      <th className="px-4 py-2 text-left text-theme-secondary">Descripción</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {endpoint.params.map((param) => (
                                      <tr key={param.name} className="border-t border-theme">
                                        <td className="px-4 py-2 font-mono text-accent">{param.name}</td>
                                        <td className="px-4 py-2 text-theme-secondary">{param.type}</td>
                                        <td className="px-4 py-2">
                                          {param.required ? (
                                            <span className="text-red-400">Sí</span>
                                          ) : (
                                            <span className="text-theme-muted">No</span>
                                          )}
                                        </td>
                                        <td className="px-4 py-2 text-theme-secondary">{param.description}</td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          )}

                          {endpoint.response && (
                            <div>
                              <h4 className="text-sm font-medium text-theme-primary mb-2">Respuesta</h4>
                              <div className="relative">
                                <pre className="bg-theme-tertiary rounded-lg p-4 text-sm font-mono text-theme-secondary overflow-x-auto">
                                  {endpoint.response}
                                </pre>
                                <button
                                  onClick={() => handleCopy(endpoint.response!, `${endpoint.method}-${endpoint.path}-resp`)}
                                  className="absolute top-2 right-2 p-1 hover:bg-theme-border rounded"
                                >
                                  {copied === `${endpoint.method}-${endpoint.path}-resp` ? (
                                    <CheckCircle className="w-4 h-4 text-emerald-400" />
                                  ) : (
                                    <Copy className="w-4 h-4" />
                                  )}
                                </button>
                              </div>
                            </div>
                          )}

                          <div className="pt-2">
                            <h4 className="text-sm font-medium text-theme-primary mb-2">Ejemplo cURL</h4>
                            <div className="relative">
                              <pre className="bg-theme-tertiary rounded-lg p-4 text-sm font-mono text-theme-secondary overflow-x-auto">
                                {`curl -X ${endpoint.method} \\
  http://localhost:3000/api/v1${endpoint.path} \\
  -H "Authorization: Bearer <token>" \\
  -H "Content-Type: application/json"`}
                              </pre>
                              <button
                                onClick={() => handleCopy(
                                  `curl -X ${endpoint.method} http://localhost:3000/api/v1${endpoint.path} -H "Authorization: Bearer <token>" -H "Content-Type: application/json"`,
                                  `${endpoint.method}-${endpoint.path}-curl`
                                )}
                                className="absolute top-2 right-2 p-1 hover:bg-theme-border rounded"
                              >
                                {copied === `${endpoint.method}-${endpoint.path}-curl` ? (
                                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                                ) : (
                                  <Copy className="w-4 h-4" />
                                )}
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
