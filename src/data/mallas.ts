// ─── mallas ─────────────────────────────────────────────────────────────────
// Curriculum per notes section (key = folder slug under contenido/Notas/, e.g.
// "redes").
// When a section has a malla, its overview page shows it as a clickable grid
// and every course gets its own page at /certs/<section>/<course-name-slug>.
//
// To attach notes to a course, put them in the folder whose name CONTAINS the
// course code, e.g.  contenido/Notas/Redes/S2 AAY1103 Conectividad de Redes/x.md
// (sub-folders inside it are fine). The code is only used for matching: on the
// site the folder shows the course name, and the URL uses it too.

export interface Course {
  code: string;      // e.g. "AAY1103" (matching only, never displayed)
  name: string;
  semester: number;  // 1-based
  cert?: boolean;    // marked with the certification ribbon in the official malla
}

export interface Malla {
  title: string;
  source: string;    // shown under the grid
  courses: Course[];
}

export const MALLAS: Record<string, Malla> = {
  redes: {
    title: 'Malla curricular',
    source: 'Ingeniería en Redes y Telecomunicaciones (Duoc UC) · asignaturas de especialidad.',
    courses: [
      { semester: 1, code: 'AAY1101', name: 'Introducción a las Telecomunicaciones' },
      { semester: 1, code: 'AAY1102', name: 'Soporte Computacional IT Essentials', cert: true },
      { semester: 1, code: 'SIY1101', name: 'Transformación Digital', cert: true },

      { semester: 2, code: 'AAY1103', name: 'Conectividad de Redes', cert: true },
      { semester: 2, code: 'AAY1104', name: 'Instalaciones y Soporte de Telecomunicaciones' },
      { semester: 2, code: 'AAY1105', name: 'Instalación de Redes de Fibra Óptica' },
      { semester: 2, code: 'SIY1102', name: 'Programación para Algoritmos para IoT' },

      { semester: 3, code: 'AAY1106', name: 'Introducción a Redes Corporativas', cert: true },
      { semester: 3, code: 'AAY1107', name: 'Técnicas y Administración en Monitoreo de Redes' },
      { semester: 3, code: 'AAY1108', name: 'Sistemas Operativos Corporativos', cert: true },
      { semester: 3, code: 'CSY1101', name: 'Introducción a Ciberseguridad' },

      { semester: 4, code: 'AAY1109', name: 'Administración y Monitoreo de Redes de Datos' },
      { semester: 4, code: 'AAY1110', name: 'Sistemas Operativos Corporativos en Cloud', cert: true },
      { semester: 4, code: 'CSY1102', name: 'CyberOps' },
      { semester: 4, code: 'BIY1101', name: 'Bases de Innovación' },

      { semester: 5, code: 'AAY1111', name: 'Networking Avanzado I', cert: true },
      { semester: 5, code: 'AAY1112', name: 'Comunicaciones Corporativas' },
      { semester: 5, code: 'CSY1103', name: 'Ciberseguridad Avanzada I', cert: true },

      { semester: 6, code: 'AAY1113', name: 'Networking Avanzado II', cert: true },
      { semester: 6, code: 'AAY1114', name: 'Programación de Redes Inteligentes' },
      { semester: 6, code: 'AAY1115', name: 'Soluciones de Colaboración y Telepresencia' },
      { semester: 6, code: 'CSY1104', name: 'Ciberseguridad Avanzada II', cert: true },
      { semester: 6, code: 'SIY1103', name: 'Prototipado de Soluciones en IoT' },

      { semester: 7, code: 'AAY1116', name: 'Diseño de Redes Corporativas' },
      { semester: 7, code: 'AAY1117', name: 'Inteligencia Artificial Aplicada a Redes' },
      { semester: 7, code: 'SIY1104', name: 'Gestión de Proyectos de Tecnología' },

      { semester: 8, code: 'TAY1102', name: 'Taller Aplicado en Conectividad y Redes' },
      { semester: 8, code: 'PPY1102', name: 'Práctica Profesional' },
    ],
  },
};
