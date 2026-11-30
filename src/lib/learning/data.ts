export type LearningLevel = "Principiante" | "Intermedio" | "Avanzado"

export interface CourseLesson {
  id: string
  title: string
  duration: string
  summary: string
  keyPoint: string
}

export interface DemoCourse {
  id: string
  title: string
  category: string
  level: LearningLevel
  duration: string
  description: string
  lessons: CourseLesson[]
}

export interface TutorialStep {
  title: string
  detail: string
  code?: string
}

export interface DemoTutorial {
  id: string
  title: string
  category: string
  readTime: string
  level: LearningLevel
  summary: string
  steps: TutorialStep[]
}

export interface QuizQuestion {
  id: string
  prompt: string
  options: string[]
  correctIndex: number
  explanation: string
}

export interface DemoQuiz {
  id: string
  title: string
  category: string
  level: LearningLevel
  description: string
  questions: QuizQuestion[]
}

/** Cursos de prueba estructurados para Learning Hub. */
export const demoCourses: DemoCourse[] = [
  {
    id: "web-moderna",
    title: "Fundamentos de Desarrollo Web Moderno",
    category: "Desarrollo Web",
    level: "Principiante",
    duration: "2 h 15 min",
    description:
      "Aprende cómo trabajan juntos HTML semántico, CSS responsivo y JavaScript moderno para construir interfaces limpias.",
    lessons: [
      {
        id: "wm-1",
        title: "Estructura semántica en HTML5",
        duration: "25 min",
        summary:
          "Uso correcto de header, nav, main, section y article para accesibilidad y SEO.",
        keyPoint: "Un documento bien estructurado facilita lectores de pantalla y mantenimiento.",
      },
      {
        id: "wm-2",
        title: "Layouts con Flexbox y CSS Grid",
        duration: "35 min",
        summary:
          "Cuándo elegir Flexbox (una dimensión) frente a Grid (filas y columnas simultáneas).",
        keyPoint: "Combina Grid para el armazón general y Flexbox para alineación interna.",
      },
      {
        id: "wm-3",
        title: "JavaScript asíncrono con async/await",
        duration: "40 min",
        summary:
          "Promesas, manejo de errores con try/catch y consumo seguro de APIs JSON.",
        keyPoint: "Valida siempre response.ok antes de parsear el cuerpo de una petición fetch.",
      },
      {
        id: "wm-4",
        title: "Buenas prácticas de rendimiento",
        duration: "35 min",
        summary:
          "Optimización de imágenes, carga diferida y reducción de bloqueos en el renderizado.",
        keyPoint: "Medir antes de optimizar evita complejidad innecesaria.",
      },
    ],
  },
  {
    id: "design-systems",
    title: "Sistemas de Diseño y Glassmorphism",
    category: "Diseño UI",
    level: "Intermedio",
    duration: "1 h 50 min",
    description:
      "Define tokens de color, jerarquía tipográfica, contraste WCAG y componentes coherentes en tema claro y oscuro.",
    lessons: [
      {
        id: "ds-1",
        title: "Tokens de color y temas",
        duration: "30 min",
        summary:
          "Centraliza superficies, bordes y acentos con variables CSS semánticas.",
        keyPoint: "Nunca pongas colores fijos sueltos en componentes si soportas tema claro y oscuro.",
      },
      {
        id: "ds-2",
        title: "Contraste y accesibilidad WCAG 2.1",
        duration: "25 min",
        summary:
          "Asegura una relación mínima de 4.5:1 en textos normales y estados de foco visibles.",
        keyPoint: "El contraste alto mejora la legibilidad en exteriores y pantallas de baja calidad.",
      },
      {
        id: "ds-3",
        title: "Glassmorphism moderado y limpio",
        duration: "30 min",
        summary:
          "Equilibrio entre transparencia, backdrop-blur y bordes sutiles sin saturar la vista.",
        keyPoint: "Aplica desenfoque en contenedores principales, no en cada botón individual.",
      },
      {
        id: "ds-4",
        title: "Escala de espaciado y tipografía",
        duration: "25 min",
        summary:
          "Ritmo vertical consistente usando múltiplos de 4px y tamaños jerárquicos claros.",
        keyPoint: "El espacio en blanco organiza mejor que agregar más líneas divisoras.",
      },
    ],
  },
  {
    id: "react-ts",
    title: "React y TypeScript en Producción",
    category: "Desarrollo Web",
    level: "Intermedio",
    duration: "3 h 00 min",
    description:
      "Arquitectura modular de componentes, tipado estricto de props y estado predecible con Next.js App Router.",
    lessons: [
      {
        id: "rt-1",
        title: "Separación de componentes servidor y cliente",
        duration: "45 min",
        summary:
          "Mantén la obtención de datos en Server Components y el estado interactivo en islas cliente.",
        keyPoint: "Menos JavaScript enviado al navegador equivale a cargas iniciales más rápidas.",
      },
      {
        id: "rt-2",
        title: "Tipos discriminados y seguridad en formularios",
        duration: "45 min",
        summary:
          "Modela estados de carga, éxito y error sin ambigüedades con uniones discriminadas.",
        keyPoint: "Si un estado inválido es imposible de representar en TypeScript, eliminas clases enteras de bugs.",
      },
      {
        id: "rt-3",
        title: "Server Actions y revalidación",
        duration: "45 min",
        summary:
          "Mutaciones seguras desde el servidor validando sesión, permisos y entradas del usuario.",
        keyPoint: "Nunca confíes únicamente en validaciones del cliente.",
      },
      {
        id: "rt-4",
        title: "Composición y reutilización sin duplicación",
        duration: "45 min",
        summary:
          "Crea contenedores reutilizables (shells) y módulos puros desacoplados de la UI.",
        keyPoint: "Separar lógica pura facilita probar y evolucionar cada herramienta.",
      },
    ],
  },
  {
    id: "productividad-digital",
    title: "Flujos de Productividad y Gestión de Proyectos",
    category: "Productividad",
    level: "Principiante",
    duration: "1 h 20 min",
    description:
      "Organiza proyectos por fases, prioriza tareas con impacto real y mantén notas y calendarios accionables.",
    lessons: [
      {
        id: "pd-1",
        title: "Dividir proyectos grandes en fases verificables",
        duration: "25 min",
        summary:
          "Define entregables claros por fase para avanzar con calidad constante.",
        keyPoint: "Un avance incremental verificado vale más que diez funciones a medias.",
      },
      {
        id: "pd-2",
        title: "Priorización práctica de tareas",
        duration: "25 min",
        summary:
          "Distingue lo urgente de lo importante y limita el trabajo simultáneo en progreso.",
        keyPoint: "Mantén máximo 2 o 3 tareas en progreso al mismo tiempo.",
      },
      {
        id: "pd-3",
        title: "Bloques de enfoque con Pomodoro",
        duration: "30 min",
        summary:
          "Combina bloques de 25 minutos con descansos breves usando el temporizador de Web Tools.",
        keyPoint: "Proteger bloques sin interrupciones duplica la calidad del trabajo técnico.",
      },
    ],
  },
  {
    id: "supabase-seguridad",
    title: "Bases de Datos y Seguridad con Supabase RLS",
    category: "Backend & Datos",
    level: "Avanzado",
    duration: "2 h 30 min",
    description:
      "Diseña tablas relacionales por usuario, políticas Row Level Security y almacenamiento privado de archivos.",
    lessons: [
      {
        id: "sb-1",
        title: "Modelado relacional ligado a auth.users",
        duration: "35 min",
        summary:
          "Referencias con on delete cascade e índices por user_id para consultas veloces.",
        keyPoint: "Indexar user_id mantiene rápidas las consultas filtradas por cuenta.",
      },
      {
        id: "sb-2",
        title: "Políticas Row Level Security (RLS)",
        duration: "45 min",
        summary:
          "Usa auth.uid() = user_id para aislar datos a nivel de base de datos.",
        keyPoint: "RLS protege los datos incluso si alguien llama directamente a la API REST.",
      },
      {
        id: "sb-3",
        title: "Buckets privados y URLs firmadas",
        duration: "35 min",
        summary:
          "Restringe carpetas por prefijo de usuario y entrega descargas temporales seguras.",
        keyPoint: "Nunca expongas archivos privados de usuario en un bucket público.",
      },
      {
        id: "sb-4",
        title: "Migraciones reproducibles en SQL",
        duration: "35 min",
        summary:
          "Escribe scripts idempotentes con create table if not exists y políticas limpias.",
        keyPoint: "Un script SQL versionado te permite recrear el entorno en segundos.",
      },
    ],
  },
]

/** Tutoriales prácticos paso a paso (contenido de prueba). */
export const demoTutorials: DemoTutorial[] = [
  {
    id: "tut-paleta-wcag",
    title: "Cómo elegir una paleta accesible para modo oscuro",
    category: "Diseño UI",
    readTime: "6 min",
    level: "Principiante",
    summary:
      "Pasos concretos para combinar un fondo azulado oscuro con acentos vibrantes sin perder legibilidad.",
    steps: [
      {
        title: "Elige una superficie base profunda",
        detail:
          "Evita el negro puro (#000000); un tono negro azulado como #05060f reduce la fatiga visual y da profundidad.",
      },
      {
        title: "Define un acento primario y uno secundario",
        detail:
          "Usa el Generador de paletas de Creative Studio en modo Análoga para encontrar combinaciones equilibradas.",
        code: `:root {\n  --background: #05060f;\n  --primary: #8b5cf6;\n  --accent: #22d3ee;\n}`,
      },
      {
        title: "Comprueba el contraste mínimo 4.5:1",
        detail:
          "Verifica que el texto principal sobre tarjetas y botones alcance al menos nivel AA antes de publicar.",
      },
    ],
  },
  {
    id: "tut-json-ts",
    title: "Convertir respuestas JSON de una API en tipos TypeScript",
    category: "Desarrollo",
    readTime: "5 min",
    level: "Principiante",
    summary:
      "Valida una respuesta JSON, ordena sus claves y genera interfaces listas para tu proyecto.",
    steps: [
      {
        title: "Pega la respuesta en el Validador JSON",
        detail:
          "Abre Developer Hub → Validador JSON y comprueba que no existan comas sobrantes ni comillas simples.",
      },
      {
        title: "Normaliza la estructura",
        detail:
          "Pulsa Ordenar claves y Formatear para inspeccionar campos opcionales y arreglos anidados.",
      },
      {
        title: "Exporta las interfaces generadas",
        detail:
          "Cambia a la pestaña Tipos TypeScript, copia el resultado y ajusta los campos opcionales con '?'.",
        code: `export interface ApiResponse {\n  id: string;\n  status: "ok" | "error";\n  items: string[];\n}`,
      },
    ],
  },
  {
    id: "tut-qr-wifi",
    title: "Crear un código QR para compartir Wi-Fi en segundos",
    category: "Utilidades",
    readTime: "3 min",
    level: "Principiante",
    summary:
      "Genera un código QR escaneable por iOS y Android para conectar invitados sin dictar contraseñas.",
    steps: [
      {
        title: "Abre Web Tools → Generador de códigos QR",
        detail: "Selecciona la pestaña Wi-Fi en la parte superior del generador.",
      },
      {
        title: "Introduce SSID y tipo de seguridad",
        detail:
          "Escribe el nombre exacto de tu red respetando mayúsculas y elige WPA/WPA2/WPA3.",
      },
      {
        title: "Descarga en SVG o PNG de alta resolución",
        detail:
          "Usa corrección de errores Media (M) o Alta (Q) y mantén alto contraste entre código y fondo.",
      },
    ],
  },
  {
    id: "tut-workspace-flow",
    title: "Organizar un lanzamiento usando My Workspace",
    category: "Productividad",
    readTime: "7 min",
    level: "Intermedio",
    summary:
      "Conecta proyectos, tareas prioritarias, carpetas de archivos y fechas clave en tu espacio personal.",
    steps: [
      {
        title: "Crea el proyecto principal",
        detail:
          "En My Workspace → Proyectos define fecha objetivo, color y porcentaje de avance inicial.",
      },
      {
        title: "Desglosa en tareas vinculadas",
        detail:
          "Abre Tareas, vincula cada pendiente al proyecto recién creado y asigna prioridad Alta/Media/Baja.",
      },
      {
        title: "Agrupa notas y entregables por carpeta",
        detail:
          "Crea una carpeta para el lanzamiento y guarda allí tus notas y archivos para encontrarlos al instante.",
      },
      {
        title: "Agenda hitos en el Calendario",
        detail:
          "Registra fechas de entrega con categoría Entrega para visualizar tu mes de un vistazo.",
      },
    ],
  },
]

/** Cuestionarios interactivos de prueba para autoevaluación. */
export const demoQuizzes: DemoQuiz[] = [
  {
    id: "quiz-html-css",
    title: "Fundamentos de HTML y CSS",
    category: "Desarrollo Web",
    level: "Principiante",
    description:
      "Pon a prueba tus bases de semántica, cajas responsivas y propiedades modernas de CSS.",
    questions: [
      {
        id: "hc-1",
        prompt: "¿Qué etiqueta HTML representa el contenido principal único de una página?",
        options: ["<section>", "<main>", "<article>", "<content>"],
        correctIndex: 1,
        explanation:
          "La etiqueta <main> identifica el contenido dominante del documento y mejora la navegación asistiva.",
      },
      {
        id: "hc-2",
        prompt: "¿Qué propiedad CSS permite crear el efecto de vidrio esmerilado detrás de un elemento?",
        options: ["filter: blur()", "backdrop-filter: blur()", "opacity-blur", "glass-effect"],
        correctIndex: 1,
        explanation:
          "backdrop-filter desenfoca únicamente lo que está detrás del elemento sin volver borroso su texto interno.",
      },
      {
        id: "hc-3",
        prompt: "¿Cuál es la principal ventaja de usar box-sizing: border-box?",
        options: [
          "Elimina los márgenes automáticamente",
          "Incluye padding y border dentro del width y height declarados",
          "Convierte el elemento en Flexbox",
          "Desactiva el desbordamiento horizontal",
        ],
        correctIndex: 1,
        explanation:
          "Con border-box, un bloque de 300px con padding de 20px sigue midiendo exactamente 300px en total.",
      },
      {
        id: "hc-4",
        prompt: "¿Qué unidad CSS se adapta mejor a la altura visible real en navegadores móviles?",
        options: ["100px", "100svh", "100em", "100ch"],
        correctIndex: 1,
        explanation:
          "svh (Small Viewport Height) considera las barras dinámicas del navegador móvil evitando saltos.",
      },
      {
        id: "hc-5",
        prompt: "¿Para qué sirve el atributo alt en una etiqueta <img>?",
        options: [
          "Cambiar el tamaño de la imagen",
          "Mostrar texto alternativo para accesibilidad y si la imagen no carga",
          "Definir el formato de compresión",
          "Alinear la imagen al centro",
        ],
        correctIndex: 1,
        explanation:
          "El atributo alt describe la imagen a lectores de pantalla y aparece si la carga falla.",
      },
    ],
  },
  {
    id: "quiz-js-ts",
    title: "JavaScript y TypeScript Esencial",
    category: "Programación",
    level: "Intermedio",
    description:
      "Evalúa tu dominio de tipos, inmutabilidad, asincronía y buenas prácticas en JS/TS.",
    questions: [
      {
        id: "jt-1",
        prompt: "¿Qué método de Array devuelve un arreglo nuevo sin modificar el original?",
        options: ["push()", "splice()", "map()", "sort()"],
        correctIndex: 2,
        explanation:
          "map() siempre retorna un nuevo arreglo transformado, mientras push, splice y sort mutan el arreglo original.",
      },
      {
        id: "jt-2",
        prompt: "¿Por qué conviene evitar eval() para evaluar expresiones de usuario?",
        options: [
          "No soporta sumas",
          "Permite inyección y ejecución de código arbitrario",
          "Solo funciona en Safari",
          "Consume menos memoria",
        ],
        correctIndex: 1,
        explanation:
          "eval() ejecuta JavaScript arbitrario en el contexto de la app, abriendo graves riesgos de seguridad (XSS).",
      },
      {
        id: "jt-3",
        prompt: "¿Qué tipo de TypeScript obliga a comprobar el tipo antes de usar un valor?",
        options: ["any", "unknown", "object", "never"],
        correctIndex: 1,
        explanation:
          "unknown es la alternativa segura a any porque exige validar (narrowing) el tipo antes de operar con el valor.",
      },
      {
        id: "jt-4",
        prompt: "¿Qué devuelve una función marcada con async?",
        options: [
          "Un booleano",
          "Siempre una Promise",
          "Un generador",
          "Un callback",
        ],
        correctIndex: 1,
        explanation:
          "Toda función async envuelve automáticamente su valor de retorno en una Promise.",
      },
      {
        id: "jt-5",
        prompt: "¿Para qué sirve crypto.getRandomValues() frente a Math.random()?",
        options: [
          "Es más corto de escribir",
          "Genera números aleatorios criptográficamente seguros",
          "Devuelve únicamente letras",
          "Funciona sin memoria",
        ],
        correctIndex: 1,
        explanation:
          "crypto.getRandomValues() usa entropía del sistema operativo, indispensable para contraseñas y tokens.",
      },
    ],
  },
  {
    id: "quiz-ui-ux",
    title: "Diseño UI y Accesibilidad Web",
    category: "Diseño UI",
    level: "Principiante",
    description:
      "Comprueba cuánto dominas sobre contraste, jerarquía visual y usabilidad en aplicaciones web.",
    questions: [
      {
        id: "ux-1",
        prompt: "¿Cuál es la relación de contraste mínima recomendada por WCAG AA para texto normal?",
        options: ["2.0:1", "3.0:1", "4.5:1", "10.0:1"],
        correctIndex: 2,
        explanation:
          "WCAG 2.1 nivel AA requiere al menos 4.5:1 para texto normal y 3:1 para texto grande.",
      },
      {
        id: "ux-2",
        prompt: "¿Qué debe incluir un botón que solo muestra un icono (sin texto visible)?",
        options: [
          "Un atributo aria-label descriptivo",
          "Un borde grueso",
          "Solo un color llamativo",
          "Nada adicional",
        ],
        correctIndex: 0,
        explanation:
          "aria-label permite que lectores de pantalla anuncien claramente la acción del botón.",
      },
      {
        id: "ux-3",
        prompt: "¿Por qué conviene usar font-variant-numeric: tabular-nums en contadores y temporizadores?",
        options: [
          "Hace los números más grandes",
          "Evita que el texto salte horizontalmente al cambiar de dígito",
          "Cambia la fuente a cursiva",
          "Aumenta el contraste",
        ],
        correctIndex: 1,
        explanation:
          "tabular-nums asigna el mismo ancho a todos los dígitos (0–9), evitando vibraciones visuales.",
      },
      {
        id: "ux-4",
        prompt: "¿Cuál es una buena práctica al mostrar funciones aún no construidas?",
        options: [
          "Simular que funcionan con datos falsos sin avisar",
          "Identificarlas honestamente como Próximamente o contenido de prueba",
          "Dejar botones rotos sin respuesta",
          "Mostrar un error 500",
        ],
        correctIndex: 1,
        explanation:
          "La transparencia genera confianza y evita frustración al probar una plataforma en evolución.",
      },
      {
        id: "ux-5",
        prompt: "¿Qué mejora inmediatamente la navegación con teclado?",
        options: [
          "Ocultar todo foco con outline: none",
          "Mantener estilos claros en :focus-visible",
          "Usar divs con onClick en vez de botones",
          "Eliminar las etiquetas label",
        ],
        correctIndex: 1,
        explanation:
          ":focus-visible muestra un indicador claro al navegar con Tab sin distraer al usar ratón.",
      },
    ],
  },
]
