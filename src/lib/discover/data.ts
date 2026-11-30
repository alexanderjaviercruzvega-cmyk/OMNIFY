export interface DiscoverAppItem {
  id: string
  name: string
  category: "Desarrollo" | "Diseño" | "Productividad" | "IA & Datos"
  pricing: "Gratis" | "Freemium" | "Open Source"
  tagline: string
  description: string
  tags: string[]
  url: string
}

export interface DigitalResourceItem {
  id: string
  title: string
  type: "Guía" | "UI Kit" | "Tipografía" | "Cheatsheet" | "Dataset"
  description: string
  tags: string[]
  format: string
  url: string
}

export interface DiscoverTemplateItem {
  id: string
  title: string
  category: "Web" | "Documentación" | "Diseño" | "Productividad"
  format: string
  filename: string
  description: string
  content: string
}

export interface RecommendationProfile {
  id: "developer" | "creator" | "productivity" | "learner"
  label: string
  summary: string
  recommendedToolIds: string[]
  recommendedCourseIds: string[]
  recommendedTemplateIds: string[]
}

/** Catálogo de aplicaciones de demostración para Discover. */
export const demoApps: DiscoverAppItem[] = [
  {
    id: "vscode",
    name: "Visual Studio Code",
    category: "Desarrollo",
    pricing: "Gratis",
    tagline: "Editor ligero extensible para todo tipo de proyectos.",
    description:
      "Depuración integrada, control de versiones Git, soporte nativo para TypeScript y miles de extensiones.",
    tags: ["IDE", "TypeScript", "Git"],
    url: "https://code.visualstudio.com",
  },
  {
    id: "supabase",
    name: "Supabase",
    category: "Desarrollo",
    pricing: "Open Source",
    tagline: "PostgreSQL, Auth, Storage y APIs listas en minutos.",
    description:
      "Plataforma backend open-source con Row Level Security y SDKs oficiales para Next.js y React.",
    tags: ["PostgreSQL", "Auth", "Storage"],
    url: "https://supabase.com",
  },
  {
    id: "figma",
    name: "Figma",
    category: "Diseño",
    pricing: "Freemium",
    tagline: "Diseño colaborativo de interfaces y prototipos en el navegador.",
    description:
      "Ideal para crear sistemas de diseño, componentes reutilizables y prototipos interactivos en tiempo real.",
    tags: ["UI/UX", "Prototipos", "Colaboración"],
    url: "https://www.figma.com",
  },
  {
    id: "excalidraw",
    name: "Excalidraw",
    category: "Diseño",
    pricing: "Open Source",
    tagline: "Pizarra virtual minimalista para diagramas y arquitectura.",
    description:
      "Dibuja flujos, wireframes y esquemas técnicos estilo boceto exportables a SVG y PNG.",
    tags: ["Diagramas", "Wireframes", "SVG"],
    url: "https://excalidraw.com",
  },
  {
    id: "obsidian",
    name: "Obsidian",
    category: "Productividad",
    pricing: "Freemium",
    tagline: "Base de conocimiento personal basada en archivos Markdown.",
    description:
      "Conecta notas entre sí mediante enlaces internos y grafo visual con total propiedad sobre tus archivos.",
    tags: ["Markdown", "Notas", "Conocimiento"],
    url: "https://obsidian.md",
  },
  {
    id: "vercel",
    name: "Vercel",
    category: "Desarrollo",
    pricing: "Freemium",
    tagline: "Despliegue continuo y vista previa automática para Next.js.",
    description:
      "Conecta tu repositorio de GitHub y publica cada cambio con HTTPS y red global en segundos.",
    tags: ["Hosting", "Next.js", "CI/CD"],
    url: "https://vercel.com",
  },
  {
    id: "huggingface",
    name: "Hugging Face",
    category: "IA & Datos",
    pricing: "Freemium",
    tagline: "Hub abierto de modelos, datasets y demos de inteligencia artificial.",
    description:
      "Explora modelos open-source, pruebas interactivas y conjuntos de datos públicos para proyectos de IA.",
    tags: ["Modelos", "Datasets", "IA"],
    url: "https://huggingface.co",
  },
  {
    id: "notion",
    name: "Notion",
    category: "Productividad",
    pricing: "Freemium",
    tagline: "Documentos, wikis y tableros flexibles para equipos y estudio.",
    description:
      "Combina bases de datos visuales, documentación de proyectos y seguimiento de entregables.",
    tags: ["Docs", "Wikis", "Equipos"],
    url: "https://www.notion.so",
  },
]

/** Recursos digitales de demostración para Discover. */
export const demoDigitalResources: DigitalResourceItem[] = [
  {
    id: "res-geist",
    title: "Familia tipográfica Geist & Geist Mono",
    type: "Tipografía",
    description:
      "Tipografía sans y monoespaciada optimizada para interfaces tecnológicas y código legible.",
    tags: ["Open Source", "UI", "Código"],
    format: "WOFF2 / OTF",
    url: "https://vercel.com/font",
  },
  {
    id: "res-lucide",
    title: "Colección de iconos Lucide",
    type: "UI Kit",
    description:
      "Más de 1,500 iconos vectoriales coherentes en formato SVG y componentes React.",
    tags: ["SVG", "React", "MIT"],
    format: "SVG / NPM",
    url: "https://lucide.dev",
  },
  {
    id: "res-mdn",
    title: "MDN Web Docs — Referencia HTML, CSS y JS",
    type: "Guía",
    description:
      "Documentación oficial de estándares web con ejemplos interactivos y tablas de compatibilidad.",
    tags: ["Estándares", "Frontend", "Referencia"],
    format: "Web",
    url: "https://developer.mozilla.org/es/",
  },
  {
    id: "res-wcag",
    title: "Guía rápida de contraste y accesibilidad WCAG 2.1",
    type: "Cheatsheet",
    description:
      "Criterios prácticos de contraste, teclado, etiquetas ARIA y legibilidad en aplicaciones web.",
    tags: ["Accesibilidad", "UI", "Checklist"],
    format: "Web",
    url: "https://www.w3.org/WAI/WCAG21/quickref/",
  },
  {
    id: "res-tailwind",
    title: "Documentación Tailwind CSS v4",
    type: "Guía",
    description:
      "Sistema de utilidades, tokens @theme y diseño responsivo moderno sin salir del CSS nativo.",
    tags: ["CSS", "Tokens", "Responsive"],
    format: "Web",
    url: "https://tailwindcss.com/docs",
  },
  {
    id: "res-public-apis",
    title: "Listado de datasets y APIs públicas de prueba",
    type: "Dataset",
    description:
      "Puntos de partida gratuitos para practicar consumo de JSON, gráficos y prototipos web.",
    tags: ["JSON", "REST", "Práctica"],
    format: "JSON / REST",
    url: "https://jsonplaceholder.typicode.com",
  },
]

/** Plantillas reales copiables y descargables (contenido de demostración). */
export const demoTemplates: DiscoverTemplateItem[] = [
  {
    id: "tpl-landing-html",
    title: "Landing Page Moderna (HTML + CSS)",
    category: "Web",
    format: "HTML",
    filename: "landing-moderna.html",
    description:
      "Estructura lista para abrir en el Editor HTML o publicar como página de presentación.",
    content: `<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Mi Producto — Landing</title>
    <style>
      body { margin: 0; font-family: system-ui, sans-serif; background: #05060f; color: #e9ebf8; }
      .hero { max-width: 820px; margin: 0 auto; padding: 96px 24px; text-align: center; }
      .badge { display: inline-block; padding: 6px 14px; border-radius: 999px; border: 1px solid rgba(255,255,255,.15); font-size: 12px; }
      h1 { font-size: clamp(2rem, 5vw, 3.5rem); margin: 20px 0 16px; }
      p { color: #9ca3c9; font-size: 1.1rem; line-height: 1.6; }
      .cta { display: inline-block; margin-top: 24px; padding: 12px 24px; border-radius: 12px; background: linear-gradient(120deg,#8b5cf6,#3b82f6,#22d3ee); color: #fff; text-decoration: none; font-weight: 600; }
    </style>
  </head>
  <body>
    <main class="hero">
      <span class="badge">Lanzamiento 2026</span>
      <h1>Construye más rápido con una base clara</h1>
      <p>Plantilla minimalista adaptable a cualquier pantalla, lista para personalizar.</p>
      <a class="cta" href="#contacto">Comenzar ahora</a>
    </main>
  </body>
</html>`,
  },
  {
    id: "tpl-readme",
    title: "README Profesional para Repositorios",
    category: "Documentación",
    format: "Markdown",
    filename: "README.md",
    description:
      "Plantilla clara para documentar instalación, variables de entorno, scripts y arquitectura.",
    content: `# Nombre del Proyecto

Breve descripción del objetivo principal y el problema que resuelve.

## Tecnologías
- Next.js + React + TypeScript
- Tailwind CSS
- Supabase

## Instalación local
\`\`\`bash
npm install
cp .env.example .env.local
npm run dev
\`\`\`

## Variables de entorno
| Variable | Descripción |
| --- | --- |
| \`NEXT_PUBLIC_SITE_URL\` | URL pública del proyecto |

## Scripts disponibles
- \`npm run dev\`: servidor de desarrollo
- \`npm run lint\`: validación con ESLint
- \`npm run build\`: compilación de producción`,
  },
  {
    id: "tpl-design-tokens",
    title: "Design Tokens CSS (Tema Oscuro y Claro)",
    category: "Diseño",
    format: "CSS",
    filename: "design-tokens.css",
    description:
      "Variables CSS listas para mantener coherencia visual en proyectos web.",
    content: `:root {
  --bg: #f5f6fb;
  --surface: #ffffff;
  --text: #0d1020;
  --muted: #5b6180;
  --primary: #7c3aed;
  --accent: #0891b2;
  --border: rgba(13, 16, 32, 0.1);
  --radius: 12px;
}

.dark {
  --bg: #05060f;
  --surface: #0b0e20;
  --text: #e9ebf8;
  --muted: #8b91b4;
  --primary: #8b5cf6;
  --accent: #22d3ee;
  --border: rgba(255, 255, 255, 0.09);
}`,
  },
  {
    id: "tpl-launch-checklist",
    title: "Checklist de Lanzamiento Web",
    category: "Productividad",
    format: "Markdown",
    filename: "checklist-lanzamiento.md",
    description:
      "Lista de verificación previa a producción para calidad, SEO, seguridad y rendimiento.",
    content: `# Checklist de Lanzamiento

## Calidad técnica
- [ ] Sin errores de TypeScript (\`tsc --noEmit\`)
- [ ] Sin advertencias críticas de ESLint
- [ ] Build de producción verificado (\`npm run build\`)

## Seguridad y cuentas
- [ ] Variables de entorno configuradas en producción
- [ ] RLS activado en todas las tablas de base de datos
- [ ] URLs de redirección de autenticación verificadas

## UX y diseño
- [ ] Probado en móvil, tableta y escritorio
- [ ] Tema oscuro y tema claro con contraste legible
- [ ] Estados vacíos y mensajes de error claros`,
  },
]

/** Perfiles para el motor de recomendaciones de Discover. */
export const recommendationProfiles: RecommendationProfile[] = [
  {
    id: "developer",
    label: "Desarrollador Web",
    summary:
      "Herramientas de código, depuración rápida y guías técnicas para programar con menos fricción.",
    recommendedToolIds: [
      "js-editor",
      "json-validator",
      "code-formatter",
      "snippet-generator",
    ],
    recommendedCourseIds: ["react-ts", "supabase-seguridad"],
    recommendedTemplateIds: ["tpl-readme", "tpl-launch-checklist"],
  },
  {
    id: "creator",
    label: "Diseñador / Creador",
    summary:
      "Recursos visuales para construir identidad de marca, banners, miniaturas y piezas gráficas.",
    recommendedToolIds: [
      "palette-generator",
      "banner-creator",
      "thumbnail-generator",
      "image-editor",
    ],
    recommendedCourseIds: ["design-systems"],
    recommendedTemplateIds: ["tpl-design-tokens", "tpl-landing-html"],
  },
  {
    id: "productivity",
    label: "Organización y Productividad",
    summary:
      "Flujo diario para planificar entregables, controlar tiempos y mantener todo en un mismo lugar.",
    recommendedToolIds: [
      "projects",
      "tasks",
      "calendar",
      "timer",
    ],
    recommendedCourseIds: ["productividad-digital"],
    recommendedTemplateIds: ["tpl-launch-checklist"],
  },
  {
    id: "learner",
    label: "Aprendizaje Continuo",
    summary:
      "Cursos guiados, práctica con editores interactivos y autoevaluación para afianzar conceptos.",
    recommendedToolIds: [
      "courses",
      "tutorials",
      "quizzes",
      "html-editor",
    ],
    recommendedCourseIds: ["web-moderna", "design-systems"],
    recommendedTemplateIds: ["tpl-landing-html", "tpl-readme"],
  },
]
