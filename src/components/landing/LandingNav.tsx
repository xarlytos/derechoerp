import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, ChevronDown, Scale } from 'lucide-react';

const navLinks = {
  modulos: [
    { label: 'Gestión de Expedientes', href: '/gestion-expedientes-abogados/' },
    { label: 'Facturación VeriFactu', href: '/facturacion-abogados-verifactu/' },
    { label: 'Calendario Judicial', href: '/calendario-judicial-plazos/' },
    { label: 'Portal del Cliente', href: '/portal-cliente-abogados/' },
    { label: 'IA Legal', href: '/ia-legal-abogados/' },
    { label: 'Integraciones', href: '/integraciones/' },
  ],
  soluciones: [
    { label: 'Abogados Autónomos', href: '/soluciones/autonomos/' },
    { label: 'Despachos Pequeños (2-5)', href: '/soluciones/despachos-pequenos/' },
    { label: 'Bufetes Medianos (5-15)', href: '/soluciones/bufetes-medianos/' },
    { label: 'Grandes Bufetes (15+)', href: '/soluciones/grandes-bufetes/' },
  ],
};

export function LandingNav() {
  const [isOpen, setIsOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-theme-primary/95 backdrop-blur-md border-b border-theme">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/software-gestion-abogados/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-accent rounded-lg flex items-center justify-center">
              <Scale className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-theme-primary">DerechGo</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6">
            {/* Módulos Dropdown */}
            <div 
              className="relative"
              onMouseEnter={() => setOpenDropdown('modulos')}
              onMouseLeave={() => setOpenDropdown(null)}
            >
              <button className="flex items-center gap-1 text-theme-secondary hover:text-theme-primary transition-colors">
                Módulos
                <ChevronDown className={`w-4 h-4 transition-transform ${openDropdown === 'modulos' ? 'rotate-180' : ''}`} />
              </button>
              <AnimatePresence>
                {openDropdown === 'modulos' && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute top-full left-0 mt-2 w-64 bg-theme-card rounded-xl shadow-xl border border-theme py-2"
                  >
                    {navLinks.modulos.map((link) => (
                      <Link
                        key={link.href}
                        to={link.href}
                        className={`block px-4 py-2 text-sm hover:bg-theme-secondary transition-colors ${
                          isActive(link.href) ? 'text-accent' : 'text-theme-secondary'
                        }`}
                      >
                        {link.label}
                      </Link>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Soluciones Dropdown */}
            <div 
              className="relative"
              onMouseEnter={() => setOpenDropdown('soluciones')}
              onMouseLeave={() => setOpenDropdown(null)}
            >
              <button className="flex items-center gap-1 text-theme-secondary hover:text-theme-primary transition-colors">
                Soluciones
                <ChevronDown className={`w-4 h-4 transition-transform ${openDropdown === 'soluciones' ? 'rotate-180' : ''}`} />
              </button>
              <AnimatePresence>
                {openDropdown === 'soluciones' && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute top-full left-0 mt-2 w-64 bg-theme-card rounded-xl shadow-xl border border-theme py-2"
                  >
                    {navLinks.soluciones.map((link) => (
                      <Link
                        key={link.href}
                        to={link.href}
                        className={`block px-4 py-2 text-sm hover:bg-theme-secondary transition-colors ${
                          isActive(link.href) ? 'text-accent' : 'text-theme-secondary'
                        }`}
                      >
                        {link.label}
                      </Link>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <Link 
              to="/guias/guia-verifactu-abogados/" 
              className={`text-theme-secondary hover:text-theme-primary transition-colors ${
                isActive('/guias/guia-verifactu-abogados/') ? 'text-accent' : ''
              }`}
            >
              Guías
            </Link>

            <Link 
              to="/demo/" 
              className={`text-theme-secondary hover:text-theme-primary transition-colors ${
                isActive('/demo/') ? 'text-accent' : ''
              }`}
            >
              Demo
            </Link>
          </div>

          {/* CTA Buttons */}
          <div className="hidden md:flex items-center gap-4">
            <Link 
              to="/login" 
              className="text-theme-secondary hover:text-theme-primary transition-colors"
            >
              Iniciar sesión
            </Link>
            <Link 
              to="/register/" 
              className="px-4 py-2 bg-accent text-white rounded-lg hover:bg-accent/90 transition-colors font-medium"
            >
              Prueba gratis
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button 
            className="md:hidden p-2 text-theme-secondary"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden border-t border-theme"
            >
              <div className="py-4 space-y-4">
                <div className="px-4">
                  <p className="text-xs font-semibold text-theme-tertiary uppercase tracking-wider mb-2">Módulos</p>
                  {navLinks.modulos.map((link) => (
                    <Link
                      key={link.href}
                      to={link.href}
                      className="block py-2 text-theme-secondary hover:text-theme-primary"
                      onClick={() => setIsOpen(false)}
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>
                <div className="px-4">
                  <p className="text-xs font-semibold text-theme-tertiary uppercase tracking-wider mb-2">Soluciones</p>
                  {navLinks.soluciones.map((link) => (
                    <Link
                      key={link.href}
                      to={link.href}
                      className="block py-2 text-theme-secondary hover:text-theme-primary"
                      onClick={() => setIsOpen(false)}
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>
                <div className="px-4 pt-4 border-t border-theme space-y-2">
                  <Link 
                    to="/guias/guia-verifactu-abogados/" 
                    className="block py-2 text-theme-secondary"
                    onClick={() => setIsOpen(false)}
                  >
                    Guías
                  </Link>
                  <Link 
                    to="/demo/" 
                    className="block py-2 text-theme-secondary"
                    onClick={() => setIsOpen(false)}
                  >
                    Demo
                  </Link>
                  <Link 
                    to="/login" 
                    className="block py-2 text-theme-secondary"
                    onClick={() => setIsOpen(false)}
                  >
                    Iniciar sesión
                  </Link>
                  <Link 
                    to="/register/" 
                    className="block w-full text-center py-2 bg-accent text-white rounded-lg"
                    onClick={() => setIsOpen(false)}
                  >
                    Prueba gratis
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </nav>
  );
}
