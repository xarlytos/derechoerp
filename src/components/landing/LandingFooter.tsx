import { Link } from 'react-router-dom';
import { Scale, Twitter, Linkedin, Youtube, Github } from 'lucide-react';

const footerLinks = {
  producto: [
    { label: 'Gestión de Expedientes', href: '/gestion-expedientes-abogados/' },
    { label: 'Facturación VeriFactu', href: '/facturacion-abogados-verifactu/' },
    { label: 'Calendario Judicial', href: '/calendario-judicial-plazos/' },
    { label: 'Portal del Cliente', href: '/portal-cliente-abogados/' },
    { label: 'IA Legal', href: '/ia-legal-abogados/' },
    { label: 'Integraciones', href: '/integraciones/' },
  ],
  soluciones: [
    { label: 'Abogados Autónomos', href: '/soluciones/autonomos/' },
    { label: 'Despachos Pequeños', href: '/soluciones/despachos-pequenos/' },
    { label: 'Bufetes Medianos', href: '/soluciones/bufetes-medianos/' },
    { label: 'Grandes Bufetes', href: '/soluciones/grandes-bufetes/' },
  ],
  empresa: [
    { label: 'Sobre nosotros', href: '/sobre-nosotros/' },
    { label: 'Demo', href: '/demo/' },
    { label: 'Guía VeriFactu', href: '/guias/guia-verifactu-abogados/' },
    { label: 'Comparativa MN Program', href: '/comparativas/mn-program-vs-derechgo/' },
    { label: 'Precios', href: '/precios/' },
    { label: 'Contacto', href: '/contacto/' },
  ],
};

const socialLinks = [
  { icon: Twitter, href: 'https://twitter.com/derechgo', label: 'Twitter' },
  { icon: Linkedin, href: 'https://linkedin.com/company/derechgo', label: 'LinkedIn' },
  { icon: Youtube, href: 'https://youtube.com/@derechgo', label: 'YouTube' },
  { icon: Github, href: 'https://github.com/derechgo', label: 'GitHub' },
];

export function LandingFooter() {
  return (
    <footer className="bg-theme-secondary border-t border-theme">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Columna 1: Logo y descripción */}
          <div className="lg:col-span-2">
            <Link to="/software-gestion-abogados/" className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-accent rounded-lg flex items-center justify-center">
                <Scale className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-theme-primary">DerechGo</span>
            </Link>
            <p className="text-theme-secondary mb-6 max-w-sm">
              El software de gestión para abogados más completo de España. 
              Gestión de expedientes, facturación VeriFactu, calendario judicial e IA legal.
            </p>
            <div className="flex gap-4">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 bg-theme-tertiary rounded-lg flex items-center justify-center text-theme-secondary hover:text-accent hover:bg-accent/10 transition-colors"
                  aria-label={social.label}
                >
                  <social.icon className="w-5 h-5" />
                </a>
              ))}
            </div>
          </div>

          {/* Columna 2: Producto */}
          <div>
            <h3 className="text-theme-primary font-semibold mb-4">Producto</h3>
            <ul className="space-y-3">
              {footerLinks.producto.map((link) => (
                <li key={link.href}>
                  <Link 
                    to={link.href}
                    className="text-theme-secondary hover:text-accent transition-colors text-sm"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Columna 3: Soluciones */}
          <div>
            <h3 className="text-theme-primary font-semibold mb-4">Soluciones</h3>
            <ul className="space-y-3">
              {footerLinks.soluciones.map((link) => (
                <li key={link.href}>
                  <Link 
                    to={link.href}
                    className="text-theme-secondary hover:text-accent transition-colors text-sm"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Columna 4: Empresa */}
          <div>
            <h3 className="text-theme-primary font-semibold mb-4">Empresa</h3>
            <ul className="space-y-3">
              {footerLinks.empresa.map((link) => (
                <li key={link.href}>
                  <Link 
                    to={link.href}
                    className="text-theme-secondary hover:text-accent transition-colors text-sm"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Fila inferior */}
        <div className="border-t border-theme mt-12 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-theme-tertiary text-sm">
            © 2026 DerechGo. Todos los derechos reservados.
          </p>
          <div className="flex flex-wrap justify-center gap-4 text-sm">
            <Link to="/aviso-legal/" className="text-theme-tertiary hover:text-theme-secondary transition-colors">
              Aviso legal
            </Link>
            <Link to="/privacidad/" className="text-theme-tertiary hover:text-theme-secondary transition-colors">
              Política de privacidad
            </Link>
            <Link to="/cookies/" className="text-theme-tertiary hover:text-theme-secondary transition-colors">
              Política de cookies
            </Link>
            <a 
              href="mailto:careers@derechgo.com" 
              className="text-theme-tertiary hover:text-theme-secondary transition-colors"
            >
              careers@derechgo.com
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
