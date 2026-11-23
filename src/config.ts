export const SITE_NAME = 'SS3K';
export const SITE_TAGLINE = 'Seguridad ofensiva y redes, paso a paso';
export const SITE_DESCRIPTION =
  'Write-ups de máquinas, metodologías de pentesting y apuntes de redes explicados paso a paso, para aprender seguridad ofensiva e infraestructura entendiendo el porqué de cada técnica.';
export const SITE_URL = 'https://ss3k.ss3k.workers.dev';
export const SITE_LANG = 'es';

// ─── author ─────────────────────────────────────────────────────────────────
// Who you are. Only /about presents you; elsewhere the site shows just your
// name as the author (post byline, footer, meta tags).
// `email` and `cv` are optional: leave them empty and their buttons disappear.
export const AUTHOR = {
  name:     'Bruno',
  handle:   'SS3K',
  role:     'Seguridad ofensiva · Redes e infraestructura',
  location: 'Chile',
  // Status pill on /about. Empty string hides it.
  availability: 'Abierto a prácticas y oportunidades en ciberseguridad',
  email: '',          // e.g. 'contacto@tudominio.cl'
  cv:    '',          // e.g. '/cv.pdf' (drop the file in public/)
  linkedin: 'https://www.linkedin.com/in/ss3k',
  github:   'https://github.com/0xSS3K',
};

// Home hero. About the reader and what they get, not about you.
export const HERO_LEAD =
  'Write-ups de máquinas, metodologías de pentesting y apuntes de redes explicados paso a paso. Para quien está aprendiendo seguridad ofensiva e infraestructura y quiere entender el porqué detrás de cada técnica.';

// Post categories (folder tags, see src/lib/posts.ts). Shown as filters on /posts.
export const CATEGORIES = [
  { label: 'Write-ups',    tag: 'writeup' },
  { label: 'Metodologías', tag: 'metodologia' },
  { label: 'Artículos',    tag: 'articulo' },
];

// "Ahora mismo": short, current status lines. Shown on /about.
export const NOW = [
  'Matriculado en Ingeniería en Redes y Telecomunicaciones (inicio 2027)',
  'Preparando la certificación CPTS de Hack The Box',
  'Publicando write-ups de máquinas retiradas',
];

// Areas of work. Shown as skills on /about.
// `note` adds a small badge next to the area name (e.g. 'en formación').
export const FOCUS: { area: string; slug: string; note?: string; items: string[] }[] = [
  {
    area: 'Pentesting web',
    slug: 'web',
    items: ['SQLi', 'XSS', 'LFI / RFI', 'File upload', 'Command injection', 'IDOR', 'CMS (WordPress, Joomla, Drupal)'],
  },
  {
    area: 'Active Directory',
    slug: 'active-directory',
    items: ['Enumeración', 'Kerberos', 'BloodHound', 'NetExec', 'Movimiento lateral'],
  },
  {
    area: 'Post-explotación',
    slug: 'post-ex',
    items: ['Privesc Linux', 'Privesc Windows', 'Pivoting y tunneling', 'Transferencia de archivos'],
  },
  {
    area: 'Recon y herramientas',
    slug: 'recon',
    items: ['Nmap', 'ffuf', 'sqlmap', 'Metasploit', 'Hashcat', 'Python'],
  },
  {
    area: 'Redes e infraestructura',
    slug: 'redes',
    note: 'en formación',
    items: ['Modelo OSI y TCP/IP', 'Enrutamiento y switching', 'Servicios de red', 'Telecomunicaciones'],
  },
];

// Formal and self-taught education. Shown on /about. `notes` links to a notes
// section (folder slug under notas/); `institution` and `period` are optional.
export const EDUCATION: { title: string; institution?: string; period?: string; detail: string; notes?: string }[] = [
  {
    title: 'Ingeniería en Redes y Telecomunicaciones',
    institution: '',   // e.g. nombre de tu universidad o instituto
    period: 'Desde 2027',
    detail: 'Elegí esta carrera para sumar a la seguridad ofensiva una base sólida en infraestructura: redes, enrutamiento, telecomunicaciones y sistemas.',
    notes: 'redes',
  },
  {
    title: 'Seguridad ofensiva (autodidacta)',
    institution: 'Hack The Box Academy, CTFs y laboratorios propios',
    period: 'En curso',
    detail: 'Ruta de pentesting completa: reconocimiento, ataques web, Active Directory, post-explotación y escalada de privilegios.',
    notes: 'cpts',
  },
];

export const ABOUT = {
  intro: [
    'Soy Bruno, de Chile. Llegué a la ciberseguridad por curiosidad: empecé a aprender seguridad ofensiva por mi cuenta, a base de laboratorios, CTFs y mucha documentación, y no he parado desde entonces.',
    'Rompiendo máquinas me di cuenta de que lo que más me atrae es la infraestructura que hay debajo: cómo se comunican los equipos, cómo se segmenta una red y cómo se diseña algo para que resista. Por eso decidí estudiar Ingeniería en Redes y Telecomunicaciones: quiero entender a fondo lo que hoy aprendo a atacar.',
    'He reportado vulnerabilidades a organizaciones públicas y privadas, participo en CTFs y practico de forma constante en Hack The Box. Casi todo lo que sé viene de probar, fallar y volver a intentarlo.',
    'Escribo este blog para que lo que aprendo le sirva a alguien más: write-ups de máquinas retiradas, metodologías de pentesting, mis notas de la CPTS y los apuntes de la carrera, explicados como me habría gustado encontrarlos cuando empecé.',
  ],

  // Highlights for the "Experiencia" block on /about.
  highlights: [
    { title: 'Reporte de vulnerabilidades', detail: 'Hallazgos reportados a organizaciones públicas y privadas.' },
    { title: 'CTFs',                        detail: 'Participación en competencias de seguridad ofensiva.' },
    { title: 'Hack The Box',                detail: 'Resolución y documentación de máquinas de dificultad media y alta.' },
    { title: 'Ruta CPTS',                   detail: 'Metodología completa documentada: recon, web, AD, post-explotación y reporte.' },
  ],

  links: [
    { label: 'linkedin',  href: 'https://www.linkedin.com/in/ss3k' },
    { label: 'github',    href: 'https://github.com/0xSS3K' },
    { label: 'instagram', href: 'https://www.instagram.com/_ss3k_/' },
  ],
};

export const ETHICS_NOTE =
  'Contenido con fines educativos. Todas las pruebas se realizan en laboratorios, máquinas retiradas o con autorización explícita.';

// ─── certs ──────────────────────────────────────────────────────────────────
// Editable metadata per notes section. The KEY must equal the section folder's
// slug under contenido/Notas/ (e.g. contenido/Notas/CPTS/ → key "cpts"). To add
// a new cert or subject area: create its folder there and add an entry here. A cert with notes but
// no entry here still renders, falling back to an upper-cased slug as its name.
export interface CertMeta {
  name: string;          // short display name, e.g. "CPTS"
  full?: string;         // expanded title
  issuer?: string;       // awarding body
  description?: string;  // one-line blurb for the /certs landing cards
  kind?: 'cert' | 'carrera'; // 'carrera' = university notes (default 'cert')
}

export const CERTS: Record<string, CertMeta> = {
  cpts: {
    name: 'CPTS',
    full: 'Certified Penetration Testing Specialist',
    issuer: 'Hack The Box',
    description: 'Notas, metodología y write-ups del recorrido CPTS: recon, web, AD, post-explotación y reporte.',
  },
  cdsa: {
    name: 'CDSA',
    full: 'Certified Defensive Security Analyst',
    issuer: 'Hack The Box',
    description: 'Notas del recorrido CDSA: incident handling, SIEM, threat hunting, análisis de tráfico, malware y forense digital.',
  },
  redes: {
    name: 'Redes y Telecom',
    full: 'Ingeniería en Redes y Telecomunicaciones',
    issuer: 'Carrera universitaria',
    kind: 'carrera',
    description: 'Apuntes de la carrera: fundamentos de redes, enrutamiento y switching, telecomunicaciones y sistemas, siempre con la mirada puesta en la seguridad.',
  },
};
