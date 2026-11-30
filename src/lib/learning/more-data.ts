import type { LearningLevel } from "@/lib/learning/data"

export interface GuideBlock {
  heading: string
  body: string
  tip?: string
  code?: string
}

export interface DemoGuide {
  id: string
  title: string
  topic: string
  level: LearningLevel
  summary: string
  blocks: GuideBlock[]
}

export interface ExerciseTestCase {
  label: string
  args: unknown[]
  expected: unknown
}

export interface DemoExercise {
  id: string
  title: string
  level: LearningLevel
  category: string
  description: string
  functionName: string
  starterCode: string
  hint: string
  solution: string
  tests: ExerciseTestCase[]
}

export interface PathMilestone {
  id: string
  title: string
  description: string
  href?: string
  cta?: string
}

export interface DemoLearningPath {
  id: string
  title: string
  level: LearningLevel
  estimatedTime: string
  summary: string
  milestones: PathMilestone[]
}

export const demoGuides: DemoGuide[] = [
  {
    id: "guide-css-layout",
    title: "Guía práctica de Flexbox y CSS Grid",
    topic: "CSS & Diseño",
    level: "Principiante",
    summary:
      "Referencia rápida para elegir y combinar Flexbox y Grid en interfaces responsivas.",
    blocks: [
      {
        heading: "Cuándo usar Flexbox",
        body: "Usa Flexbox para alinear elementos en una sola dirección (fila o columna), como barras de navegación, grupos de botones o tarjetas con contenido distribuido.",
        code: `.toolbar {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 0.75rem;\n}`,
      },
      {
        heading: "Cuándo usar CSS Grid",
        body: "Usa Grid cuando necesitas controlar filas y columnas a la vez, por ejemplo cuadrículas de tarjetas o dashboards adaptables.",
        code: `.cards-grid {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));\n  gap: 1rem;\n}`,
        tip: "Con auto-fit y minmax evitas escribir múltiples media queries manuales.",
      },
    ],
  },
  {
    id: "guide-git",
    title: "Guía esencial de Git para proyectos reales",
    topic: "Flujo de desarrollo",
    level: "Principiante",
    summary:
      "Comandos clave del día a día para versionar cambios con seguridad y sin conflictos.",
    blocks: [
      {
        heading: "Ciclo básico de guardado",
        body: "Revisa siempre qué archivos cambiaron antes de confirmar para no subir secretos como .env.local.",
        code: `git status --short\ngit add src/\ngit commit -m "Describe el cambio en imperativo"\ngit push`,
      },
      {
        heading: "Trabajar con ramas limpias",
        body: "Crea una rama independiente cuando pruebes una función experimental para mantener main siempre estable.",
        code: `git checkout -b feat/nueva-herramienta\ngit switch main`,
        tip: "Mantén commits pequeños y enfocados en una sola tarea o fase.",
      },
    ],
  },
  {
    id: "guide-ts",
    title: "Patrones útiles de TypeScript en React y Next.js",
    topic: "TypeScript",
    level: "Intermedio",
    summary:
      "Tipos discriminados, utilidades Pick/Omit y validación segura de datos externos.",
    blocks: [
      {
        heading: "Uniones discriminadas para estados",
        body: "Modelar respuestas con una propiedad literal ok evita comprobar múltiples banderas booleanas contradictorias.",
        code: `type Result<T> =\n  | { ok: true; data: T }\n  | { ok: false; error: string };`,
      },
      {
        heading: "Usar unknown en fronteras externas",
        body: "Los datos de JSON.parse o formularios deben tratarse como unknown hasta validarlos explícitamente.",
        tip: "Activar strict: true en tsconfig.json detecta errores antes de llegar a producción.",
      },
    ],
  },
  {
    id: "guide-security",
    title: "Seguridad web práctica: variables de entorno y RLS",
    topic: "Seguridad",
    level: "Intermedio",
    summary:
      "Principios indispensables para proteger claves API y datos de usuarios en aplicaciones modernas.",
    blocks: [
      {
        heading: "Variables públicas vs. privadas",
        body: "En Next.js, todo lo que empieza con NEXT_PUBLIC_ viaja al navegador. Las claves de IA o service_role nunca deben llevar ese prefijo.",
      },
      {
        heading: "Aislamiento por usuario en PostgreSQL",
        body: "Row Level Security (RLS) obliga a que cada consulta solo devuelva filas donde auth.uid() = user_id.",
        code: `alter table public.notes enable row level security;\ncreate policy "solo_propias" on public.notes\n  for all using (auth.uid() = user_id);`,
      },
    ],
  },
]

export const demoExercises: DemoExercise[] = [
  {
    id: "ex-reverse",
    title: "Invertir una cadena de texto",
    level: "Principiante",
    category: "Strings",
    description:
      "Completa la función invertirTexto(texto) para devolver la cadena invertida carácter por carácter.",
    functionName: "invertirTexto",
    starterCode: `function invertirTexto(texto) {\n  // Escribe tu solución aquí\n  return texto;\n}`,
    hint: "Puedes convertir la cadena en arreglo con Array.from(texto), usar .reverse() y unir con .join('').",
    solution: `function invertirTexto(texto) {\n  return Array.from(texto).reverse().join("");\n}`,
    tests: [
      { label: 'invertirTexto("omnify")', args: ["omnify"], expected: "yfinmo" },
      { label: 'invertirTexto("hola")', args: ["hola"], expected: "aloh" },
      { label: 'invertirTexto("")', args: [""], expected: "" },
    ],
  },
  {
    id: "ex-even-sum",
    title: "Sumar números pares de un arreglo",
    level: "Principiante",
    category: "Arrays",
    description:
      "Implementa sumarPares(numeros) para devolver la suma de todos los números pares del arreglo.",
    functionName: "sumarPares",
    starterCode: `function sumarPares(numeros) {\n  // Filtra los pares (n % 2 === 0) y súmalos\n  return 0;\n}`,
    hint: "Combina .filter((n) => n % 2 === 0) con .reduce((acc, n) => acc + n, 0).",
    solution: `function sumarPares(numeros) {\n  return numeros\n    .filter((n) => n % 2 === 0)\n    .reduce((acc, n) => acc + n, 0);\n}`,
    tests: [
      { label: "sumarPares([1, 2, 3, 4, 6])", args: [[1, 2, 3, 4, 6]], expected: 12 },
      { label: "sumarPares([1, 3, 5])", args: [[1, 3, 5]], expected: 0 },
      { label: "sumarPares([10, -2, 7])", args: [[10, -2, 7]], expected: 8 },
    ],
  },
  {
    id: "ex-palindrome",
    title: "Detector de palíndromos",
    level: "Intermedio",
    category: "Lógica",
    description:
      "Crea esPalindromo(frase) que devuelva true si la frase se lee igual al derecho y al revés ignorando mayúsculas y espacios.",
    functionName: "esPalindromo",
    starterCode: `function esPalindromo(frase) {\n  // Normaliza a minúsculas y quita espacios\n  return false;\n}`,
    hint: "Usa frase.toLowerCase().replace(/\\s+/g, '') y compáralo con su versión invertida.",
    solution: `function esPalindromo(frase) {\n  const limpia = frase.toLowerCase().replace(/\\s+/g, "");\n  return limpia === Array.from(limpia).reverse().join("");\n}`,
    tests: [
      { label: 'esPalindromo("Anita lava la tina")', args: ["Anita lava la tina"], expected: true },
      { label: 'esPalindromo("OMNIFY")', args: ["OMNIFY"], expected: false },
      { label: 'esPalindromo("Reconocer")', args: ["Reconocer"], expected: true },
    ],
  },
  {
    id: "ex-unique",
    title: "Eliminar duplicados conservando orden",
    level: "Intermedio",
    category: "Estructuras",
    description:
      "Implementa sinDuplicados(lista) para retornar un nuevo arreglo sin elementos repetidos manteniendo su orden original.",
    functionName: "sinDuplicados",
    starterCode: `function sinDuplicados(lista) {\n  // Devuelve un arreglo sin repetidos\n  return lista;\n}`,
    hint: "Set conserva el orden de inserción en JavaScript: Array.from(new Set(lista)).",
    solution: `function sinDuplicados(lista) {\n  return Array.from(new Set(lista));\n}`,
    tests: [
      { label: "sinDuplicados([1, 2, 2, 3, 1])", args: [[1, 2, 2, 3, 1]], expected: [1, 2, 3] },
      { label: 'sinDuplicados(["a", "b", "a"])', args: [["a", "b", "a"]], expected: ["a", "b"] },
      { label: "sinDuplicados([])", args: [[]], expected: [] },
    ],
  },
]

export const demoLearningPaths: DemoLearningPath[] = [
  {
    id: "path-frontend",
    title: "Ruta Frontend Moderno",
    level: "Principiante",
    estimatedTime: "4 semanas",
    summary:
      "De HTML y CSS responsivo hasta aplicaciones modulares con JavaScript, TypeScript y accesibilidad.",
    milestones: [
      {
        id: "pf-1",
        title: "Dominar HTML semántico y CSS moderno",
        description: "Estudia el curso de Fundamentos Web y practica en el Editor HTML y CSS.",
        href: "/developer-hub/html-editor",
        cta: "Abrir Editor HTML",
      },
      {
        id: "pf-2",
        title: "Resolver retos de JavaScript",
        description: "Completa los ejercicios interactivos de arreglos, cadenas y lógica.",
        href: "/learning/exercises",
        cta: "Ir a Ejercicios",
      },
      {
        id: "pf-3",
        title: "Construir un sistema visual accesible",
        description: "Crea tu paleta WCAG AA y genera tus tokens CSS.",
        href: "/creative-studio/palette-generator",
        cta: "Generador de paletas",
      },
      {
        id: "pf-4",
        title: "Evaluar conocimientos",
        description: "Aprueba los cuestionarios de HTML/CSS y JavaScript/TypeScript.",
        href: "/learning/quizzes",
        cta: "Tomar cuestionario",
      },
    ],
  },
  {
    id: "path-fullstack",
    title: "Ruta Full-Stack con Next.js y Supabase",
    level: "Intermedio",
    estimatedTime: "5 semanas",
    summary:
      "Arquitectura con App Router, autenticación segura, políticas RLS y despliegue continuo.",
    milestones: [
      {
        id: "pfs-1",
        title: "Fundamentos de React + TypeScript",
        description: "Completa el curso de React y TypeScript en producción.",
        href: "/learning/courses",
        cta: "Ver Cursos",
      },
      {
        id: "pfs-2",
        title: "Validar contratos JSON y generar tipos",
        description: "Usa el Validador JSON para inspeccionar APIs y exportar interfaces TS.",
        href: "/developer-hub/json-validator",
        cta: "Validador JSON",
      },
      {
        id: "pfs-3",
        title: "Modelado y seguridad con Supabase RLS",
        description: "Revisa la guía de seguridad y el fragmento SQL con Row Level Security.",
        href: "/developer-hub/snippet-generator",
        cta: "Generador de fragmentos",
      },
      {
        id: "pfs-4",
        title: "Gestionar entregables y despliegue",
        description: "Organiza tu proyecto real usando My Workspace y el checklist de lanzamiento.",
        href: "/workspace/projects",
        cta: "Abrir Proyectos",
      },
    ],
  },
  {
    id: "path-creator",
    title: "Ruta Diseño UI y Contenido Digital",
    level: "Principiante",
    estimatedTime: "3 semanas",
    summary:
      "Crea identidad visual coherente, banners, miniaturas de alto impacto y recursos optimizados.",
    milestones: [
      {
        id: "pc-1",
        title: "Paletas de color y contraste",
        description: "Sigue el tutorial de modo oscuro accesible y diseña tu paleta base.",
        href: "/learning/tutorials",
        cta: "Ver Tutoriales",
      },
      {
        id: "pc-2",
        title: "Diseño de banners y miniaturas HD",
        description: "Exporta tus primeras piezas en Creative Studio en PNG y JPEG.",
        href: "/creative-studio/banner-creator",
        cta: "Creador de banners",
      },
      {
        id: "pc-3",
        title: "Optimización multimedia e iconografía",
        description: "Comprime imágenes a WebP y exporta iconos vectoriales consistentes.",
        href: "/creative-studio/media-tools",
        cta: "Herramientas multimedia",
      },
    ],
  },
]
