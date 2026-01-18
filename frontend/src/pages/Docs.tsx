import AppShell from '../components/layout/AppShell';

const GUIDE_ITEMS = [
  {
    title: '1. Conecta tus datos',
    description:
      'Sube archivos CSV o XLSX desde el panel de datasets. DataPulse detecta columnas, tipos de datos y relaciones automáticamente.',
  },
  {
    title: '2. Revisa el análisis automático',
    description:
      'Obtén resúmenes descriptivos, métricas principales, detección de outliers y correlaciones sin escribir SQL.',
  },
  {
    title: '3. Genera dashboards',
    description:
      'Elige recomendaciones preconstruidas o crea visualizaciones personalizadas arrastrando métricas y dimensiones.',
  },
  {
    title: '4. Comparte insights',
    description:
      'Comparte dashboards con tu equipo, programa alertas y exporta reportes en PDF o enlaces compartibles.',
  },
];

const FAQ_ITEMS = [
  {
    question: '¿Qué formatos de archivo soporta DataPulse?',
    answer: 'Actualmente CSV y XLSX. Próximamente se añadirán conectores para Snowflake, BigQuery y bases SQL.',
  },
  {
    question: '¿Cómo se calculan las métricas automáticas?',
    answer:
      'El motor de análisis ejecuta perfiles estadísticos sobre cada columna, calcula KPIs relevantes según el dominio y sugiere visualizaciones basadas en patrones detectados.',
  },
  {
    question: '¿Es posible versionar datasets?',
    answer:
      'Sí. Cada carga crea una versión. Puedes comparar resultados entre versiones y revertir si lo necesitas.',
  },
];

export default function Docs() {
  return (
    <AppShell>
      <header className="max-w-3xl">
        <p className="text-xs uppercase tracking-[0.3em] text-primary-300">Documentación</p>
        <h1 className="mt-3 text-3xl font-semibold text-white">Empieza a dominar DataPulse</h1>
        <p className="mt-2 text-sm text-slate-400">
          Encuentra guías rápidas, mejores prácticas y respuestas a preguntas frecuentes para lanzar dashboards en minutos.
        </p>
      </header>

      <section className="mt-10 grid gap-6 md:grid-cols-2">
        {GUIDE_ITEMS.map((item) => (
          <article key={item.title} className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 shadow-lg shadow-black/30">
            <h2 className="text-lg font-semibold text-white">{item.title}</h2>
            <p className="mt-3 text-sm text-slate-400">{item.description}</p>
          </article>
        ))}
      </section>

      <section className="mt-16 max-w-3xl">
        <h2 className="text-2xl font-semibold text-white">Preguntas frecuentes</h2>
        <div className="mt-6 space-y-4">
          {FAQ_ITEMS.map((item) => (
            <details
              key={item.question}
              className="group rounded-xl border border-slate-800 bg-slate-900/40 p-5"
              open={item === FAQ_ITEMS[0]}
            >
              <summary className="cursor-pointer text-sm font-semibold text-primary-200 transition group-open:text-primary-100">
                {item.question}
              </summary>
              <p className="mt-3 text-sm text-slate-400">{item.answer}</p>
            </details>
          ))}
        </div>
      </section>
    </AppShell>
  );
}
