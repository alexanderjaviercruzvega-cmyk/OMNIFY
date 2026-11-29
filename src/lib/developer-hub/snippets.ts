export type SnippetLanguage =
  | "html"
  | "css"
  | "javascript"
  | "typescript"
  | "react"
  | "sql"

export interface SnippetVariable {
  key: string
  label: string
  defaultValue: string
  placeholder?: string
}

export interface CodeSnippetTemplate {
  id: string
  title: string
  description: string
  language: SnippetLanguage
  category: string
  variables: SnippetVariable[]
  template: string
}

export interface CustomSnippet {
  id: string
  title: string
  language: SnippetLanguage
  code: string
  createdAt: string
}

export const SNIPPET_LANGUAGES: Array<{ id: SnippetLanguage | "all"; label: string }> = [
  { id: "all", label: "Todos" },
  { id: "html", label: "HTML" },
  { id: "css", label: "CSS" },
  { id: "javascript", label: "JavaScript" },
  { id: "typescript", label: "TypeScript" },
  { id: "react", label: "React" },
  { id: "sql", label: "SQL" },
]

export const snippetTemplates: CodeSnippetTemplate[] = [
  {
    id: "html-boilerplate",
    title: "Documento HTML5 semántico",
    description: "Estructura base lista para páginas web responsivas.",
    language: "html",
    category: "Estructura",
    variables: [
      { key: "title", label: "Título de la página", defaultValue: "Mi proyecto" },
      { key: "lang", label: "Idioma", defaultValue: "es" },
    ],
    template: `<!DOCTYPE html>
<html lang="{{lang}}">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>{{title}}</title>
  </head>
  <body>
    <header>
      <h1>{{title}}</h1>
    </header>
    <main>
      <p>Contenido principal aquí.</p>
    </main>
  </body>
</html>`,
  },
  {
    id: "css-glass-card",
    title: "Tarjeta con Glassmorphism",
    description: "Superficie translúcida moderna con desenfoque y borde sutil.",
    language: "css",
    category: "Diseño",
    variables: [
      { key: "className", label: "Clase CSS", defaultValue: "glass-card" },
      { key: "radius", label: "Radio (px)", defaultValue: "16" },
      { key: "blur", label: "Desenfoque (px)", defaultValue: "16" },
    ],
    template: `.{{className}} {
  background: rgba(17, 20, 42, 0.55);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: {{radius}}px;
  backdrop-filter: blur({{blur}}px);
  -webkit-backdrop-filter: blur({{blur}}px);
  padding: 1.5rem;
  transition: transform 0.25s ease, border-color 0.25s ease;
}

.{{className}}:hover {
  transform: translateY(-4px);
  border-color: rgba(139, 92, 246, 0.45);
}`,
  },
  {
    id: "css-responsive-grid",
    title: "Cuadrícula CSS adaptable automática",
    description: "Grid responsive sin media queries usando auto-fit y minmax.",
    language: "css",
    category: "Layout",
    variables: [
      { key: "className", label: "Clase CSS", defaultValue: "auto-grid" },
      { key: "minWidth", label: "Ancho mínimo (px)", defaultValue: "260" },
      { key: "gap", label: "Espaciado (rem)", defaultValue: "1.25" },
    ],
    template: `.{{className}} {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, {{minWidth}}px), 1fr));
  gap: {{gap}}rem;
}`,
  },
  {
    id: "js-fetch-helper",
    title: "Petición Fetch con control de errores",
    description: "Función async reutilizable para consumir APIs REST JSON.",
    language: "javascript",
    category: "Red",
    variables: [
      { key: "fnName", label: "Nombre de función", defaultValue: "fetchData" },
      {
        key: "endpoint",
        label: "URL del endpoint",
        defaultValue: "https://api.ejemplo.com/items",
      },
    ],
    template: `async function {{fnName}}(signal) {
  const response = await fetch("{{endpoint}}", {
    headers: { Accept: "application/json" },
    signal,
  });

  if (!response.ok) {
    throw new Error(\`Error HTTP \${response.status}: \${response.statusText}\`);
  }

  return response.json();
}`,
  },
  {
    id: "js-debounce",
    title: "Función Debounce",
    description: "Retrasa la ejecución de búsquedas o eventos frecuentes.",
    language: "javascript",
    category: "Utilidades",
    variables: [
      { key: "delay", label: "Retraso por defecto (ms)", defaultValue: "300" },
    ],
    template: `export function debounce(fn, delay = {{delay}}) {
  let timerId;
  return (...args) => {
    clearTimeout(timerId);
    timerId = setTimeout(() => fn(...args), delay);
  };
}`,
  },
  {
    id: "ts-result-type",
    title: "Tipo Result discriminado",
    description: "Manejo seguro de éxitos y errores tipados en TypeScript.",
    language: "typescript",
    category: "Tipos",
    variables: [
      { key: "typeName", label: "Nombre del tipo", defaultValue: "ActionResult" },
    ],
    template: `export type {{typeName}}<T, E = string> =
  | { ok: true; data: T }
  | { ok: false; error: E };

export function ok<T>(data: T): {{typeName}}<T, never> {
  return { ok: true, data };
}

export function fail<E = string>(error: E): {{typeName}}<never, E> {
  return { ok: false, error };
}`,
  },
  {
    id: "react-component",
    title: "Componente React + TypeScript",
    description: "Componente tipado reutilizable con props claras.",
    language: "react",
    category: "Componentes",
    variables: [
      { key: "name", label: "Nombre del componente", defaultValue: "FeatureCard" },
      { key: "propName", label: "Prop principal", defaultValue: "title" },
    ],
    template: `interface {{name}}Props {
  {{propName}}: string;
  description?: string;
}

export function {{name}}({ {{propName}}, description }: {{name}}Props) {
  return (
    <article className="rounded-xl border p-5">
      <h3 className="text-base font-semibold">{{{propName}}}</h3>
      {description && (
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      )}
    </article>
  );
}`,
  },
  {
    id: "sql-supabase-table",
    title: "Tabla Supabase con RLS",
    description: "Crea una tabla por usuario con Row Level Security activado.",
    language: "sql",
    category: "Base de datos",
    variables: [
      { key: "table", label: "Nombre de tabla", defaultValue: "projects" },
    ],
    template: `create table if not exists public.{{table}} (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  created_at timestamptz not null default now()
);

alter table public.{{table}} enable row level security;

create policy "Usuarios ven sus propios registros"
  on public.{{table}} for select
  using (auth.uid() = user_id);

create policy "Usuarios gestionan sus propios registros"
  on public.{{table}} for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);`,
  },
]

export function renderSnippetTemplate(
  snippet: CodeSnippetTemplate,
  values: Record<string, string>
): string {
  return snippet.variables.reduce((output, variable) => {
    const val = values[variable.key]?.trim() || variable.defaultValue
    return output.replaceAll(`{{${variable.key}}}`, val)
  }, snippet.template)
}
