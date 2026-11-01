export const SITE_NAME = 'SS3K';
export const SITE_DESCRIPTION =
  'Blog y portafolio de Bruno (SS3K): pentesting, write-ups de laboratorios, metodología y notas de estudio sobre seguridad ofensiva.';
export const SITE_URL = 'https://0xss3k.github.io';
export const SITE_LANG = 'es';

// ─── author ─────────────────────────────────────────────────────────────────
// Who you are, in one glance. Shown on the home hero, /about and the meta tags.
// `email` and `cv` are optional: leave them empty and their buttons disappear.
export const AUTHOR = {
  name:     'Bruno',
  handle:   'SS3K',
  role:     'Pentester junior · Seguridad ofensiva',
  location: 'Chile',
  // Status pill on the home page. Empty string hides it.
  availability: 'Abierto a prácticas y oportunidades en ciberseguridad',
  email: '',          // e.g. 'contacto@tudominio.cl'
  cv:    '',          // e.g. '/cv.pdf' (drop the file in public/)
  linkedin: 'https://www.linkedin.com/in/ss3k',
  github:   'https://github.com/0xSS3K',
};

export const HERO_LEAD =
  'Me dedico a la seguridad ofensiva: entender cómo fallan los sistemas para ayudar a protegerlos. Aquí documento lo que aprendo con write-ups, metodología y notas de pentesting.';

// "Ahora mismo": short, current status lines. Shown in the home terminal and on /about.
export const NOW = [
  'Preparando la certificación CPTS de Hack The Box',
  'Iniciando estudios formales en 2027',
  'Publicando write-ups de máquinas retiradas',
];

// Areas of work. Shown as cards on the home page and as skills on /about.
export const FOCUS = [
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
];

export const ABOUT = {
  intro: [
    'Soy Bruno, de Chile. Me formé en seguridad ofensiva de manera autodidacta, a base de laboratorios, CTFs y mucha documentación, y sigo aprendiendo a diario.',
    'He reportado vulnerabilidades a organizaciones públicas y privadas, participo en CTFs y practico de forma constante en Hack The Box. Casi todo lo que sé viene de probar, fallar y volver a intentarlo.',
    'Este blog es mi cuaderno abierto: write-ups de máquinas retiradas, metodologías de enumeración y las notas que voy construyendo para la CPTS. Lo escribo para ordenar lo que aprendo y para que le sirva a quien venga detrás.',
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

export const FOOTER_SIGN_OFF = '❋ Hombre soy, nada de lo humano me es ajeno. ❋';
export const ETHICS_NOTE =
  'Contenido con fines educativos. Todas las pruebas se realizan en laboratorios, máquinas retiradas o con autorización explícita.';
export const NAV_ORNAMENT = '❋';

// ─── certs ──────────────────────────────────────────────────────────────────
// Editable metadata per certification. The KEY must equal the cert's folder
// slug under notas/ (e.g. notas/cpts/ → key "cpts"). To add a new cert: drop
// its notes under notas/<slug>/ and add an entry here. A cert with notes but
// no entry here still renders, falling back to an upper-cased slug as its name.
export interface CertMeta {
  name: string;          // short display name, e.g. "CPTS"
  full?: string;         // expanded title
  issuer?: string;       // awarding body
  description?: string;  // one-line blurb for the /certs landing cards
}

export const CERTS: Record<string, CertMeta> = {
  cpts: {
    name: 'CPTS',
    full: 'Certified Penetration Testing Specialist',
    issuer: 'Hack The Box',
    description: 'Notas, metodología y write-ups del recorrido CPTS: recon, web, AD, post-explotación y reporte.',
  },
};
