export const SITE_NAME = 'SS3K';
export const SITE_TAGLINE = 'Detección, respuesta y seguridad ofensiva';
export const SITE_DESCRIPTION =
  'Blog de Bruno Gómez Ferrara (SS3K), analista de ciberseguridad en Santiago de Chile: informes de respuesta a incidentes, write-ups de máquinas, metodologías de pentesting y notas de estudio, explicados paso a paso.';
export const SITE_URL = 'https://0xss3k.github.io';
export const SITE_LANG = 'es';

// ─── author ─────────────────────────────────────────────────────────────────
// Who you are. Only /about presents you; elsewhere the site shows just your
// name as the author (post byline, footer, meta tags).
// `email` and `cv` are optional: leave them empty and their buttons disappear.
export const AUTHOR = {
  name:     'Bruno Gómez Ferrara',
  handle:   'SS3K',
  role:     'Analista de ciberseguridad · SOC y pentesting',
  location: 'Santiago, Chile',
  // Status pill on /about. Empty string hides it.
  availability: 'Disponible full time · SOC, ciberseguridad o pentest junior',
  email: 'brunoandresgomezferrara@gmail.com',
  cv:    '',          // e.g. '/cv.pdf' (drop the file in public/)
  linkedin: 'https://www.linkedin.com/in/ss3k',
  github:   'https://github.com/0xSS3K',
};

// Home hero. Who writes it and what the reader gets.
export const HERO_LEAD =
  'Soy Bruno, analista de ciberseguridad en Santiago. Aprendí atacando y hoy trabajo los dos lados: detectar ataques en logs, alertas y tráfico, y encontrar vulnerabilidades antes que otro. Aquí publico informes de incidentes, write-ups, metodologías y mis notas de estudio.';

// Featured work on the home page, above the latest posts. Keep 2–3 items:
// this is what a recruiter clicks. `kind` is a short label ('SOC', 'Pentest').
export const FEATURED: { title: string; href: string; kind: string; detail: string }[] = [
  {
    title: 'Informe forense de tráfico: IcedID y C2 de post-explotación',
    href: '/posts/informe-forense-pcap-icedid',
    kind: 'SOC · DFIR',
    detail: 'Análisis de un PCAP con Wireshark, Zeek y Suricata: línea de tiempo, IoC, MITRE ATT&CK y reglas de detección probadas.',
  },
  {
    title: 'HTB Yummy (Hard): de un JWT forjado a root',
    href: '/posts/htb-yummy',
    kind: 'Pentest',
    detail: 'Directory traversal, clave RSA débil factorizada para forjar un JWT, SQLi con escritura de archivos y abuso de crons.',
  },
  {
    title: 'PoC para CVE-2024-10914',
    href: 'https://github.com/0xSS3K/CVE-2024-10914__POC',
    kind: 'Pentest · Código',
    detail: 'Exploit en Python para una inyección de comandos en una interfaz CGI, desde la entrada hasta la ejecución remota.',
  },
];

// Post categories (folder tags, see src/lib/posts.ts). Shown as filters on /posts.
export const CATEGORIES = [
  { label: 'Informes',     tag: 'articulo' },
  { label: 'Write-ups',    tag: 'writeup' },
  { label: 'Metodologías', tag: 'metodologia' },
];

// "Ahora mismo": short, current status lines. Shown on /about.
export const NOW = [
  'Buscando mi primer rol full time como Analista SOC, analista de ciberseguridad o pentester junior',
  'Construyendo un laboratorio de Active Directory donde ejecuto ataques y escribo su detección (Wazuh + Sysmon + Sigma)',
  'Avanzando los recorridos CDSA y CPTS de Hack The Box',
  'Desde 2027: Ingeniería en Redes y Telecomunicaciones en Duoc UC, jornada vespertina',
];

// Areas of work. Shown as skills on /about.
// `note` adds a small badge next to the area name (e.g. 'en formación').
export const FOCUS: { area: string; slug: string; note?: string; items: string[] }[] = [
  {
    area: 'Detección y respuesta',
    slug: 'blue',
    items: ['SIEM (Splunk, Elastic)', 'Windows Event Logs y Sysmon', 'Suricata y Zeek', 'Wireshark / tcpdump', 'Reglas Sigma y YARA', 'Informes de incidente', 'MITRE ATT&CK'],
  },
  {
    area: 'Pentesting web',
    slug: 'web',
    items: ['OWASP WSTG', 'SQLi', 'XSS', 'LFI / RFI', 'Command injection', 'IDOR', 'CMS (WordPress, Joomla, Drupal)'],
  },
  {
    area: 'Active Directory',
    slug: 'active-directory',
    items: ['Enumeración', 'Kerberos', 'BloodHound', 'NetExec', 'Movimiento lateral', 'Detección de estos ataques'],
  },
  {
    area: 'Post-explotación',
    slug: 'post-ex',
    items: ['Privesc Linux', 'Privesc Windows', 'Pivoting y tunneling'],
  },
  {
    area: 'Herramientas y código',
    slug: 'recon',
    items: ['Python', 'Bash', 'Nmap', 'Burp Suite', 'ffuf', 'Metasploit', 'Hashcat', 'Git'],
  },
  {
    area: 'Redes e infraestructura',
    slug: 'redes',
    note: 'en formación',
    items: ['Modelo OSI y TCP/IP', 'Enrutamiento y switching', 'Fortinet (NSE)', 'Hosting, DNS y TLS'],
  },
];

// Formal and self-taught education. Shown on /about. `notes` links to a notes
// section (folder slug under notas/); `institution` and `period` are optional.
export const EDUCATION: { title: string; institution?: string; period?: string; detail: string; notes?: string }[] = [
  {
    title: 'Ingeniería en Redes y Telecomunicaciones',
    institution: 'Duoc UC · jornada vespertina',
    period: 'Desde 2027',
    detail: 'Base formal en infraestructura: redes, enrutamiento, telecomunicaciones y sistemas.',
    notes: 'redes',
  },
  {
    title: 'Seguridad defensiva (CDSA)',
    institution: 'Hack The Box Academy',
    period: 'En curso',
    detail: 'Incident handling, SIEM, threat hunting, análisis de tráfico, malware y forense digital.',
    notes: 'cdsa',
  },
  {
    title: 'Seguridad ofensiva (CPTS)',
    institution: 'Hack The Box Academy, CTFs y laboratorios propios',
    period: 'En curso',
    detail: 'Reconocimiento, ataques web, Active Directory, post-explotación y reporte.',
    notes: 'cpts',
  },
];

export const ABOUT = {
  intro: [
    'Soy Bruno Gómez Ferrara, de Santiago de Chile. Llegué a la ciberseguridad por curiosidad y aprendí atacando: laboratorios, CTFs, Hack The Box (rango Hacker, 30+ máquinas) y mucha documentación.',
    'Con el tiempo entendí que atacar y defender son el mismo conocimiento. Cuando ejecuto una técnica en un laboratorio, lo siguiente que hago es buscar qué evento la delata y cómo escribir la regla que la detecta. Por eso hoy trabajo los dos lados: detección y respuesta, y pentesting.',
    'Desde diciembre de 2024 creo y mantengo sitios web para pymes: hosting, dominios, DNS, certificados, respaldos y atención directa a clientes. También he reportado vulnerabilidades de forma responsable a organizaciones públicas y privadas.',
    'Escribo este blog para que lo que aprendo le sirva a alguien más: informes de incidentes, write-ups de máquinas retiradas, metodologías y mis notas de estudio.',
  ],

  // Highlights for the "Experiencia" block on /about.
  highlights: [
    { title: 'Desarrollo web y soporte freelance', detail: 'Sitios para pymes desde diciembre de 2024.' },
    { title: 'Divulgación responsable',           detail: 'Vulnerabilidades reportadas a organizaciones públicas y privadas.' },
    { title: 'Informe de respuesta a incidentes', detail: 'Análisis forense de tráfico con IoC, línea de tiempo y reglas Suricata.' },
    { title: 'Hack The Box',                      detail: 'Rango Hacker, máquinas de dificultad media y alta.' },
  ],

  links: [
    { label: 'linkedin',     href: 'https://www.linkedin.com/in/ss3k' },
    { label: 'github',       href: 'https://github.com/0xSS3K' },
    { label: 'hack the box', href: 'https://app.hackthebox.com/public/users/1646391' },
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
    name: 'Redes y Telecomunicaciones',
    full: 'Ingeniería en Redes y Telecomunicaciones (Duoc UC)',
    issuer: 'Carrera universitaria',
    kind: 'carrera',
    description: 'Apuntes de la carrera: fundamentos de redes, enrutamiento y switching, telecomunicaciones y sistemas, siempre con la mirada puesta en la seguridad.',
  },
};
