import { motion } from 'framer-motion';
import { Check, X } from 'lucide-react';

// Content from derechgo-contenido-v3.json - pillar-page comparison_table
const comparisonContent = {
  title: '¿Por qué elegir DerechGo frente a otros programas de gestión para abogados?',
  intro: 'El mercado de software para abogados en España tiene varias opciones: MN Program (el veterano del sector), Kleos (de Wolters Kluwer), SuDespacho y Clio, entre otros. DerechGo se diferencia en varios aspectos fundamentales:',
  headers: ['Característica', 'DerechGo', 'MN Program', 'Kleos', 'SuDespacho', 'Clio'],
  rows: [
    {
      feature: 'Precio visible',
      values: ['Sí (29-99€) ✓', 'No publica', 'No publica', 'Sí', 'Sí (USD)']
    },
    {
      feature: 'IA Legal integrada',
      values: ['✓', '✗', '✗', '✗', 'Limitada']
    },
    {
      feature: 'VeriFactu nativo',
      values: ['✓', '✓', '✗', '✓', '✗']
    },
    {
      feature: 'Sin permanencia',
      values: ['✓', '✗', '✗', '✓', '✓']
    },
    {
      feature: 'Portal cliente',
      values: ['✓', '✓', '✓', '✗', '✓']
    },
    {
      feature: 'LexNET integrado',
      values: ['✓', '✓', '✓', '✗', '✗']
    },
    {
      feature: 'Diseñado para España',
      values: ['✓', '✓', 'Parcial', '✓', '✗']
    }
  ],
  footer: 'DerechGo es el único software del mercado español que combina precios transparentes, IA legal real integrada en todos los planes, cumplimiento nativo con VeriFactu, integración con LexNET y ausencia total de permanencia. Todo en una interfaz moderna y fácil de usar.',
  footerLink: { text: 'Ver comparativas detalladas →', url: '/comparativas/' }
};

export function ComparisonSection() {
  const renderCell = (value: string, index: number) => {
    const isDerechGo = index === 0;
    
    if (value === '✓') {
      return (
        <Check className={`w-5 h-5 mx-auto ${isDerechGo ? 'text-green-500' : 'text-green-500/60'}`} />
      );
    }
    if (value === '✗') {
      return (
        <X className={`w-5 h-5 mx-auto ${isDerechGo ? 'text-red-500' : 'text-red-500/60'}`} />
      );
    }
    return (
      <span className={isDerechGo ? 'text-accent font-semibold' : 'text-theme-secondary'}>
        {value}
      </span>
    );
  };

  return (
    <section id="comparativa" className="py-20 bg-theme-secondary/20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-theme-primary mb-4">
            {comparisonContent.title}
          </h2>
          <p className="text-lg text-theme-secondary max-w-3xl mx-auto">
            {comparisonContent.intro}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="bg-theme-card rounded-xl shadow-lg border border-theme overflow-hidden"
        >
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-theme-secondary text-theme-primary">
                  {comparisonContent.headers.map((header, index) => (
                    <th 
                      key={index}
                      className={`px-4 py-4 font-semibold ${index === 0 ? 'text-left' : 'text-center'} ${index === 1 ? 'text-accent' : ''}`}
                    >
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {comparisonContent.rows.map((row, rowIndex) => (
                  <tr
                    key={rowIndex}
                    className={rowIndex % 2 === 0 ? 'bg-theme-card' : 'bg-theme-secondary/20'}
                  >
                    <td className="px-4 py-4 text-theme-secondary font-medium">{row.feature}</td>
                    {row.values.map((value, colIndex) => (
                      <td key={colIndex} className="px-4 py-4 text-center">
                        {renderCell(value, colIndex)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          <div className="p-6 bg-theme-secondary/10 border-t border-theme">
            <p className="text-sm text-theme-secondary mb-3">{comparisonContent.footer}</p>
            <a 
              href={comparisonContent.footerLink.url}
              className="text-accent hover:text-accent/80 font-medium inline-flex items-center gap-1 text-sm"
            >
              {comparisonContent.footerLink.text}
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
