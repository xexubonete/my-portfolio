import type { YearsTemplate } from '@/lib/experience'

/** A label with its emoji kept apart; the design renders labels without it. */
type Labelled = { emoji: string; label: string }

type Content = {
  meta: { title: string; description: string }
  a11y: {
    skip: string
    mainNav: string
    switchLanguage: string
    external: string
    openCv: string
    cvPreview: string
  }
  nav: { brand: string; home: string }
  intro: {
    /** "Hola, soy" / "Hi, I'm" — precedes the big name. */
    greeting: string
    /** The name, one line per word, so the surname can be set in orange. */
    name: [string, string]
    /** The one-line value proposition under the name. */
    tagline: string
    /** The single short paragraph kept in the hero; more detail lives in About. */
    paragraphs: string[]
    /** Labels for the hero's three actions: write, download the CV, jump to experience. */
    actions: { write: string; cv: string; experience: string }
    photoAlt: string
  }
  /** The two facts in the hero's meta pill: where, and the current status. */
  titleBlock: {
    basedValue: string
    available: string
  }
  /** Labels for the story rail, the quiet index of the page's stacked
      landmarks (hero, the two sheet bands, contact). */
  storyNav: {
    ariaLabel: string
    groups: { work: string; profile: string }
  }
  /** Headline items of the stack, looping on the tape. */
  tape: string[]
  experience: {
    title: YearsTemplate
    /** Static: a frozen year count would be stale in <title>/og:title. */
    pageTitle: string
    /** The bare figure: "+4 years". */
    years: YearsTemplate
    sectionTitle: string
    pageLead: string
    roles: string
    viewMore: string
    stack: string
    eyebrow: string
    back: string
  }
  skills: {
    title: string
    groups: (Labelled & { items: string[] })[]
  }
  projects: { title: string; here: string; all: string }
  about: { title: string; paragraphs: string[] }
  goals: {
    title: string
    meta: string
    intro: string
    items: (Labelled & { text: string })[]
  }
  softSkills: { title: string; items: string[] }
  languages: { title: string; items: { name: string; level: string }[] }
  study: { title: string }
  profile: { title: string; meta: string }
  quote: { text: string; accent: string; author: string }
  cv: { title: string; caption: string; download: string }
  contact: {
    title: string
    meta: string
    items: (Labelled & { href: string; detail: string })[]
    photoAlt: string
  }
  footer: { builtWith: string }
  notFound: {
    eyebrow: string
    code: string
    title: string
    body: string
    back: string
    photoAlt: string
  }
}

const frameworks = (microservices: string) => [
  'C#',
  'SQL',
  '.NET',
  '.NET Core 3.1',
  '.NET Framework 4.8',
  'REST APIs',
  'gRPC',
  'RabbitMQ',
  microservices,
  'Dapper',
  'Entity Framework Core',
  'Entity Framework 6.0',
  'Hangfire',
  'MediatR',
  'AutoMapper',
  'FluentValidation',
  'SignalR',
  'xUnit / MSTest',
  'Serilog',
  'Swagger / OpenAPI',
  'Angular',
]
const patterns = [
  'Clean Architecture',
  'DDD Domain-Driven Design',
  'CQRS',
  'MediatR pattern',
  'Repository',
  'Unit of Work',
  'Vertical Slice Architecture',
]
const databases = [
  'PostgreSQL',
  'SQL Server',
  'Azure Cosmos DB',
  'Stored Procedures',
]
const devops = [
  'Azure',
  'Azure Blob Storage',
  'Azure DevOps',
  'Pipelines',
  'CI/CD',
  'Jenkins',
  'Git',
  'GitHub',
]
const tools = ['Postman', 'Bruno', 'Team Explorer']

// Note: Astro.props.lang is 'es' | 'en'; see Lang in ./routes.ts.
const quote = {
  text: 'The only way to go fast, is to go well.',
  accent: 'go well.',
  author: 'Robert C. Martin',
}

const tape = [
  'C#',
  '.NET 10',
  'gRPC',
  'CQRS',
  'Clean Architecture',
  'Microservices',
  'Entity Framework',
  'Dapper',
  'MediatR',
  'Hangfire',
  'Azure',
  'SQL Server',
  'PostgreSQL',
  'AlloyDB',
  'Google Cloud',
  'Vertical Slice Architecture',
  'Hexagonal Architecture',
  'DDD',
  'Azure Cosmos DB',
  'Claude',
  'Gemini',
  'Google Antigravity',
]

const PHONE = 'tel:+34722243881'
const PHONE_TEXT = '+34 722 243 881'
const MAIL = 'mailto:xexubonete@gmail.com'
const MAIL_TEXT = 'xexubonete@gmail.com'
const LINKEDIN = 'https://www.linkedin.com/in/jesus-bonete-sanchez/'
const LINKEDIN_TEXT = 'jesus-bonete-sanchez'
const GITHUB = 'https://github.com/xexubonete'
const GITHUB_TEXT = 'xexubonete'

export const CONTENT: Record<'es' | 'en', Content> = {
  es: {
    meta: {
      title: 'Jesús Bonete - Portfolio',
      description:
        'Jesús Bonete - Portfolio, Proyectos, CV, Sobre Mí, Contacto, Experiencia, Estudios',
    },
    a11y: {
      skip: 'Saltar al contenido',
      mainNav: 'Principal',
      switchLanguage: 'Idioma',
      external: '(se abre en una pestaña nueva)',
      openCv: 'Abrir el CV',
      cvPreview: 'Vista previa del CV',
    },
    nav: { brand: 'dotnet developer', home: 'Inicio' },
    intro: {
      greeting: 'Hola, soy',
      name: ['Jesús', 'Bonete'],
      tagline:
        'Desarrollador backend centrado en crear aplicaciones eficientes y escalables.',
      paragraphs: [
        'Me especializo en servicios robustos y seguros, optimización de bases de datos e integración impecable con el frontend desde el servidor. La IA es el núcleo de mi forma de trabajar: la integro en mi día a día para desarrollar más rápido, automatizar tareas repetitivas y elevar la calidad del código sin sacrificar buenas prácticas.',
      ],
      actions: {
        write: 'Escríbeme',
        cv: 'Descargar CV',
        experience: 'Ver experiencia',
      },
      photoAlt: 'memoji de Jesús Bonete',
    },
    titleBlock: {
      basedValue: 'Elda, Alicante (Spain)',
      available: 'En Wayvant',
    },
    storyNav: {
      ariaLabel: 'Secciones de la página',
      groups: { work: 'En qué ayudo', profile: 'Quién soy' },
    },
    tape,
    experience: {
      title: { plus: 'Experiencia (+{n}a)', exact: 'Experiencia ({n}a)' },
      pageTitle: 'Experiencia laboral',
      years: { plus: '+{n} años', exact: '{n} años' },
      sectionTitle: 'Experiencia',
      pageLead: 'Experiencia laboral',
      roles: 'puestos',
      viewMore: 'Ver más',
      stack: 'Stack:',
      eyebrow: '01 — Experiencia',
      back: 'Volver al inicio',
    },
    skills: {
      title: 'Stack',
      groups: [
        {
          emoji: '📚',
          label: 'Frameworks y librerías',
          items: frameworks('Microservicios'),
        },
        {
          emoji: '🧑‍🎨',
          label: 'Patrones de diseño',
          items: [...patterns, 'Arquitectura hexagonal'],
        },
        {
          emoji: '📊',
          label: 'Bases de datos',
          items: [...databases, 'AlloyDB'],
        },
        {
          emoji: '☁️',
          label: 'DevOps y Cloud',
          items: [...devops, 'Google Cloud', 'Bitbucket'],
        },
        { emoji: '🧰', label: 'Herramientas', items: tools },
      ],
    },
    projects: {
      title: 'Proyectos',
      here: 'estás aquí',
      all: 'Todos los repos',
    },
    about: {
      title: 'Sobre mí',
      paragraphs: [
        'Mas allá de la programación, me apasiona entrenar🏋️‍♂️ y llevar una vida saludable🍏.',
        'Otra afición que practico es jugar a airsoft🎖️ los fines de semana.',
        'Saco el máximo partido de LLMs, agentes y asistentes como Claude, Gemini o Google Antigravity para acelerar cada fase, de la arquitectura al despliegue, tomando mejores decisiones en menos tiempo. Cuido el código limpio, la arquitectura sólida y el crecimiento en cada proyecto. Apasionado de la tecnología, siempre busco nuevos retos.',
      ],
    },
    goals: {
      title: 'Objetivos',
      meta: 'IA en el backend',
      intro:
        'Quiero especializarme en integrar la IA en el backend, dominando:',
      items: [
        {
          emoji: '🤖',
          label: 'Integración de LLMs',
          text: 'Conectar modelos como Claude, GPT o Gemini a servicios y APIs backend de forma segura y eficiente.',
        },
        {
          emoji: '🧠',
          label: 'RAG y bases vectoriales',
          text: 'Búsqueda semántica con embeddings y bases de datos vectoriales para dar contexto propio a los modelos.',
        },
        {
          emoji: '🛠️',
          label: 'Agentes y tool calling',
          text: 'Orquestar agentes que invocan herramientas y APIs (function calling, MCP) para automatizar flujos.',
        },
        {
          emoji: '📊',
          label: 'Evaluación y observabilidad',
          text: 'Medir calidad, latencia y coste de los LLMs con evals y trazas para llevar la IA a producción con garantías.',
        },
      ],
    },
    softSkills: {
      title: 'Soft skills',
      items: [
        'Autoaprendizaje',
        'Trabajo en equipo',
        'Resolución de problemas',
        'Comunicación',
        'Adaptabilidad',
        'Liderazgo',
        'Trabajo bajo presión',
        'Proactividad',
      ],
    },
    languages: {
      title: 'Idiomas',
      items: [
        { name: 'Español', level: 'Nativo' },
        { name: 'Inglés', level: 'B2' },
      ],
    },
    study: { title: 'Aprendizaje' },
    profile: { title: 'Perfil', meta: 'sobre mí · idiomas' },
    quote,
    cv: {
      title: 'CV',
      caption: 'Vista previa de mi CV — haz clic para verlo y descargarlo',
      download: 'Ver y descargar CV',
    },
    contact: {
      title: 'Contacto',
      meta: 'hablemos',
      items: [
        { emoji: '🤙', label: 'Llámame', href: PHONE, detail: PHONE_TEXT },
        { emoji: '📧', label: 'Escríbeme', href: MAIL, detail: MAIL_TEXT },
        {
          emoji: '👔',
          label: 'LinkedIn',
          href: LINKEDIN,
          detail: LINKEDIN_TEXT,
        },
        { emoji: '🎖️', label: 'GitHub', href: GITHUB, detail: GITHUB_TEXT },
      ],
      photoAlt: 'memoji de Jesús relajado',
    },
    footer: { builtWith: 'Hecho con Astro' },
    notFound: {
      eyebrow: 'error',
      code: '404',
      title: 'Página no encontrada',
      body: 'Lo sentimos, no encontramos la página que buscas.',
      back: 'Volver al inicio',
      photoAlt: 'memoji de Jesús relajado',
    },
  },
  en: {
    meta: {
      title: 'Jesús Bonete - Portfolio',
      description:
        'Jesús Bonete - Portfolio, Projects, CV, About Me, Contact, Experience, Study',
    },
    a11y: {
      skip: 'Skip to content',
      mainNav: 'Primary',
      switchLanguage: 'Language',
      external: '(opens in a new tab)',
      openCv: 'Open the CV',
      cvPreview: 'CV preview',
    },
    nav: { brand: 'dotnet developer', home: 'Home' },
    intro: {
      greeting: "Hi, I'm",
      name: ['Jesús', 'Bonete'],
      tagline:
        'Backend developer focused on building efficient and scalable applications.',
      paragraphs: [
        'I specialize in robust, secure services, database optimization and seamless integration with the frontend from the server side. AI is at the core of how I work: I weave it into my daily workflow to build faster, automate repetitive tasks and raise code quality without compromising best practices.',
      ],
      actions: {
        write: 'Email me',
        cv: 'Download CV',
        experience: 'See experience',
      },
      photoAlt: 'memoji of Jesús Bonete',
    },
    titleBlock: {
      basedValue: 'Elda, Alicante (Spain)',
      available: 'At Wayvant',
    },
    storyNav: {
      ariaLabel: 'Page sections',
      groups: { work: 'What I do', profile: 'Who I am' },
    },
    tape,
    experience: {
      title: { plus: 'Experience (+{n}yr)', exact: 'Experience ({n}yr)' },
      pageTitle: 'Work experience',
      years: { plus: '+{n} years', exact: '{n} years' },
      sectionTitle: 'Experience',
      pageLead: 'Work experience',
      roles: 'roles',
      viewMore: 'View more',
      stack: 'Stack:',
      eyebrow: '01 — Experience',
      back: 'Back home',
    },
    skills: {
      title: 'Stack',
      groups: [
        {
          emoji: '📚',
          label: 'Frameworks and libraries',
          items: frameworks('Microservices'),
        },
        {
          emoji: '🧑‍🎨',
          label: 'Design patterns',
          items: [...patterns, 'Hexagonal Architecture'],
        },
        {
          emoji: '📊',
          label: 'Databases',
          items: [...databases, 'AlloyDB'],
        },
        {
          emoji: '☁️',
          label: 'DevOps and Cloud',
          items: [...devops, 'Google Cloud', 'Bitbucket'],
        },
        { emoji: '🧰', label: 'Tools', items: tools },
      ],
    },
    projects: {
      title: 'Projects',
      here: 'you are here',
      all: 'All repositories',
    },
    about: {
      title: 'About me',
      paragraphs: [
        "Beyond coding, I'm passionate about the gym 🏋️‍♂️ and living a healthy lifestyle 🍏.",
        'Another hobby of mine is playing airsoft 🎖️ on weekends.',
        "I make the most of LLMs, agents and assistants like Claude, Gemini, and Google Antigravity to speed up every phase, from architecture to deployment, making better decisions in less time. I care about clean code, solid architecture and growing with every project. Passionate about technology, I'm always after new challenges.",
      ],
    },
    goals: {
      title: 'Goals',
      meta: 'AI in the backend',
      intro:
        'I want to specialize in integrating AI into the backend, mastering:',
      items: [
        {
          emoji: '🤖',
          label: 'LLM integration',
          text: 'Connecting models like Claude, GPT or Gemini to backend services and APIs securely and efficiently.',
        },
        {
          emoji: '🧠',
          label: 'RAG & vector databases',
          text: 'Semantic search with embeddings and vector databases to ground models with your own data.',
        },
        {
          emoji: '🛠️',
          label: 'Agents & tool calling',
          text: 'Orchestrating agents that call tools and APIs (function calling, MCP) to automate workflows.',
        },
        {
          emoji: '📊',
          label: 'Evals & observability',
          text: 'Measuring quality, latency and cost of LLMs with evals and tracing to ship AI to production with confidence.',
        },
      ],
    },
    softSkills: {
      title: 'Soft skills',
      items: [
        'Self-learning',
        'Teamwork',
        'Problem solving',
        'Communication',
        'Adaptability',
        'Leadership',
        'Working under pressure',
        'Proactivity',
      ],
    },
    languages: {
      title: 'Languages',
      items: [
        { name: 'Spanish', level: 'Native' },
        { name: 'English', level: 'B2' },
      ],
    },
    study: { title: 'Study' },
    profile: { title: 'Profile', meta: 'about · languages' },
    quote,
    cv: {
      title: 'CV',
      caption: 'Preview of my resume — click to view and download',
      download: 'View & download CV',
    },
    contact: {
      title: 'Contact',
      meta: "let's talk",
      items: [
        { emoji: '🤙', label: 'Call me', href: PHONE, detail: PHONE_TEXT },
        { emoji: '📧', label: 'Email me', href: MAIL, detail: MAIL_TEXT },
        {
          emoji: '👔',
          label: 'LinkedIn',
          href: LINKEDIN,
          detail: LINKEDIN_TEXT,
        },
        { emoji: '🎖️', label: 'GitHub', href: GITHUB, detail: GITHUB_TEXT },
      ],
      photoAlt: 'memoji of Jesús taking it easy',
    },
    footer: { builtWith: 'Built with Astro' },
    notFound: {
      eyebrow: 'error',
      code: '404',
      title: 'Page not found',
      body: "Sorry, we couldn't find the page you're looking for.",
      back: 'Go back home',
      photoAlt: 'memoji of Jesús taking it easy',
    },
  },
}
