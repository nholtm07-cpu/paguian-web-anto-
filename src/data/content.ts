import type {
  AudienceItem,
  GalleryItem,
  OrientationInfoItem,
  PlatformFeature,
  ResourceRow,
  RoutineStep,
} from '../types';

export const BRAND = {
  name: 'Educación Digital',
  slogan: 'Recursos que incluyen, aprendizajes que transforman.',
  coverImageSrc: '/images/portada-eduinclusion.png',
  coverImageAlt:
    'Educadora y estudiante utilizando una tableta y materiales didácticos en un ambiente educativo con apoyos visuales',
};

export const HOME_FEATURES: PlatformFeature[] = [
  {
    id: 'materiales-didacticos',
    title: 'Materiales didácticos',
    description:
      'Actividades de lectura, escritura y matemática con instrucciones claras y apoyos concretos.',
    iconName: 'blocks',
    accentColor: '#7545CF',
  },
  {
    id: 'pictogramas-apoyos',
    title: 'Pictogramas y apoyos visuales',
    description:
      'Recursos para comprender instrucciones, anticipar actividades y organizar rutinas.',
    iconName: 'pictograms',
    accentColor: '#159DD8',
  },
  {
    id: 'recursos-digitales',
    title: 'Recursos digitales',
    description:
      'Fichas imprimibles, tarjetas y actividades educativas de fácil utilización.',
    iconName: 'digital',
    accentColor: '#132653',
  },
  {
    id: 'orientaciones-familias',
    title: 'Orientaciones para familias',
    description:
      'Ideas prácticas para acompañar el aprendizaje cotidiano.',
    iconName: 'families',
    accentColor: '#7545CF',
  },
  {
    id: 'estrategias-inclusion',
    title: 'Estrategias de inclusión',
    description:
      'Propuestas que favorecen la participación y el respeto por las diferencias.',
    iconName: 'inclusion',
    accentColor: '#159DD8',
  },
];

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'material-manipulativo',
    title: 'Material manipulativo',
    subtitle: 'Apoyos concretos para el aula y el hogar',
    description:
      'Bloques, fichas de conteo y tarjetas visuales que permiten explorar conceptos matemáticos y de vocabulario mediante la manipulación directa.',
    imageSrc: '/src/assets/images/material_manipulativo_clean_1795739482258.jpg',
    imageAlt:
      'Mesa educativa de madera con bloques de colores, bandejas de clasificación con fichas táctiles y tarjetas ilustradas de apoyo al aprendizaje',
  },
  {
    id: 'agendas-visuales',
    title: 'Agendas visuales',
    subtitle: 'Anticipación y organización diaria',
    description:
      'Secuencias removibles con pictogramas claros que ayudan a ordenar los pasos de una actividad y fortalecen la autonomía en la rutina.',
    imageSrc: '/src/assets/images/agenda_visual_clean_1795739482692.jpg',
    imageAlt:
      'Agenda visual en un mural de corcho y fieltro azul con cinco tarjetas removibles de pictogramas que ordenan una rutina escolar',
  },
  {
    id: 'recursos-digitales-galeria',
    title: 'Recursos digitales',
    subtitle: 'Fichas imprimibles y actividades interactivas',
    description:
      'Actividades visuales de alto contraste pensadas para tabletas o impresión sencilla, acompañadas de guías claras para familias y equipos educativos.',
    imageSrc: '/src/assets/images/recursos_digitales_1795739459718.jpg',
    imageAlt:
      'Tableta sobre un soporte mostrando actividades educativas accesibles con figuras y pictogramas, junto a lápices de colores y fichas impresas',
  },
];

export const AUDIENCE_ITEMS: AudienceItem[] = [
  {
    id: 'familias',
    title: 'Familias y cuidadores',
    description:
      'Familias y cuidadores que buscan apoyar el aprendizaje en casa.',
    iconName: 'families',
  },
  {
    id: 'tecnicos',
    title: 'Técnicos en Educación Diferencial',
    description:
      'Técnicos en Educación Diferencial y asistentes de la educación.',
    iconName: 'technicians',
  },
  {
    id: 'docentes',
    title: 'Docentes y equipos educativos',
    description:
      'Docentes y equipos educativos que necesitan complementar sus actividades pedagógicas.',
    iconName: 'teachers',
  },
  {
    id: 'estudiantes',
    title: 'Estudiantes',
    description:
      'Estudiantes que requieren diferentes formas de acceder a la información y participar en actividades.',
    iconName: 'students',
  },
];

export const RESOURCE_TABLE_ROWS: ResourceRow[] = [
  {
    id: 'agendas-visuales',
    recurso: 'Agendas visuales',
    ejemploUso: 'Ordenar los pasos de la rutina diaria',
    beneficioEsperado: 'Facilitar la anticipación y autonomía',
  },
  {
    id: 'tarjetas-pictogramas',
    recurso: 'Tarjetas y pictogramas',
    ejemploUso: 'Representar acciones e instrucciones',
    beneficioEsperado: 'Apoyar la comprensión y comunicación',
  },
  {
    id: 'material-matematico',
    recurso: 'Material matemático',
    ejemploUso: 'Clasificar objetos y representar cantidades',
    beneficioEsperado: 'Facilitar la comprensión de conceptos',
  },
  {
    id: 'fichas-lectoescritura',
    recurso: 'Fichas de lectoescritura',
    ejemploUso: 'Asociar imágenes con palabras',
    beneficioEsperado: 'Apoyar el reconocimiento de vocabulario',
  },
  {
    id: 'juegos-educativos',
    recurso: 'Juegos educativos',
    ejemploUso: 'Clasificar, asociar y seguir turnos',
    beneficioEsperado: 'Favorecer la participación y práctica de habilidades',
  },
];

export const ROUTINE_STEPS: RoutineStep[] = [
  {
    step: 1,
    activity: 'Preparo mis materiales',
    visualSupport: 'Mochila y lápices',
    iconType: 'backpack',
  },
  {
    step: 2,
    activity: 'Reviso las instrucciones',
    visualSupport: 'Hoja de indicaciones',
    iconType: 'sheet',
  },
  {
    step: 3,
    activity: 'Realizo la actividad',
    visualSupport: 'Mano escribiendo',
    iconType: 'writing',
  },
  {
    step: 4,
    activity: 'Reviso mi trabajo',
    visualSupport: 'Visto bueno',
    iconType: 'check',
  },
  {
    step: 5,
    activity: 'Ordeno y guardo',
    visualSupport: 'Caja de materiales',
    iconType: 'box',
  },
];

export const HOME_GUIDELINES: string[] = [
  'Presentar una instrucción a la vez y comprobar que se comprende.',
  'Mostrar un ejemplo antes de solicitar una respuesta independiente.',
  'Ofrecer alternativas para responder: señalar, dibujar, hablar o manipular objetos.',
  'Respetar el ritmo de trabajo y ofrecer pausas cuando sean necesarias.',
  'Reconocer los avances y coordinar los apoyos con el equipo educativo cuando corresponda.',
];

export const ORIENTATION_INFO: OrientationInfoItem[] = [
  {
    id: 'duracion',
    label: 'Duración',
    value: '15 minutos',
    detail: 'Sesión breve y focalizada en ejemplos prácticos de uso.',
    iconName: 'clock',
  },
  {
    id: 'modalidad',
    label: 'Modalidad propuesta',
    value: 'En línea mediante Google Meet',
    detail: 'Acceso cómodo desde el hogar o el establecimiento educativo.',
    iconName: 'video',
  },
  {
    id: 'temas',
    label: 'Temas abordados',
    value: 'Materiales, pictogramas, rutinas y recursos digitales',
    detail:
      'Selección de materiales didácticos, uso de pictogramas, organización de rutinas y recursos digitales.',
    iconName: 'layers',
  },
  {
    id: 'alcance',
    label: 'Carácter de la actividad',
    value: 'Actividad demostrativa sin cobro',
    detail: 'Desarrollada en el marco de un proyecto académico de Técnico en Educación Diferencial.',
    iconName: 'academic',
  },
];
