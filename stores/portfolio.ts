export interface ContactItem {
  label: string
  value: string
  href: string
}

export interface EducationItem {
  title: string
  institution: string
  period: string
  description: string
}

export interface CertificationItem {
  name: string
  issuer: string
  year: string
    icon: string
}

export interface ExperienceItem {
  role: string
  company: string
  period: string
    subRoles?: Array<{
        title: string
        period: string
    }>
  achievements: string[]
}

export const usePortfolioStore = defineStore('portfolio', {
  state: () => ({
    personalInfo: {
        fullName: 'Sergio Renato Mendoza Pisconte',
        title: 'Ingeniero de Sistema',
        summary:
            'Me desempeño como Software Engineer, liderando equipos ágiles de alto rendimiento, gestionando proyectos tecnológicos desde la planificación hasta el despliegue en producción.'
    },
    education: [
        {
            title: 'Ingeniería de Sistemas',
            institution: 'Universidad Autónoma del Perú',
            period: '2011 - 2016',
            description: 'Formación sólida en desarrollo de software, arquitectura de sistemas y administración de bases de datos. La carrera incluyó formación humana, investigación formativa, ciberseguridad y protección de sistemas, además de cursos orientados a la transformación digital y al diseño de soluciones tecnológicas. También adquirí habilidades en desarrollo e implementación de sistemas de información, fortaleciendo mi perfil técnico y profesional.'
        },
        {
            title: 'Maestría en Project Management',
            institution: 'Universidad Tecnológica del Perú',
            period: '2023 - 2025',
            description: 'Formación orientada a la dirección y gestión de proyectos bajo las buenas prácticas del PMI, con un enfoque global y alineado con estándares internacionales. El programa está acreditado por el Global Accreditation Center (GAC) del PMI y ofrece preparación para la certificación PMP. Desarrollé competencias en planificación, liderazgo de equipos, control del alcance, gestión de recursos, calidad y riesgos, aplicables a proyectos empresariales, tecnológicos, públicos, privados y de innovación.'
        }
    ] as EducationItem[],
    certifications: [
        {
            name: 'DevOps Essentials',
            issuer: 'CertiProf',
            year: '2024',
            icon: 'https://www.google.com/s2/favicons?domain=certiprof.com&sz=64'
        },
        {
            name: 'DevOps Foundation',
            issuer: 'CertiProf',
            year: '2024',
            icon: 'https://www.google.com/s2/favicons?domain=certiprof.com&sz=64'
        },
        {
            name: 'Cybersecurity Awareness - CAPC',
            issuer: 'CertiProf',
            year: '2024',
            icon: 'https://www.google.com/s2/favicons?domain=certiprof.com&sz=64'
        },
        {
            name: 'GitHub Foundations',
            issuer: 'GitHub',
            year: '2024',
            icon: 'https://github.com/favicon.ico'
        },
        {
            name: 'Excel Intermedio',
            issuer: 'Universidad Nacional de Ingeniería',
            year: '2023',
            icon: 'https://www.sistemasuni.edu.pe/templates/sistemasuni/favicon.ico'
        },
        {
            name: 'Python',
            issuer: 'Universidad Nacional de Ingeniería',
            year: '2023',
            icon: 'https://www.sistemasuni.edu.pe/templates/sistemasuni/favicon.ico'
        },
        {
            name: 'Scrum Master Certified (SMC)',
            issuer: 'SCRUMstudy',
            year: '2022',
            icon: 'https://www.scrumstudy.com/favicon.ico'
        },
        {
            name: 'Scrum Developer Certified (SDC)',
            issuer: 'SCRUMstudy',
            year: '2022',
            icon: 'https://www.scrumstudy.com/favicon.ico'
        },
        {
            name: 'Scrum Fundamentals Certified (SFC)',
            issuer: 'SCRUMstudy',
            year: '2022',
            icon: 'https://www.scrumstudy.com/favicon.ico'
        },
        {
            name: 'Java Web Developer',
            issuer: 'CIBERTEC',
            year: '2022',
            icon: 'https://www.cibertec.edu.pe/favicon.ico'
        },
        {
            name: 'Certified PHP Developer',
            issuer: 'W3Schools',
            year: '2022',
            icon: 'https://www.w3schools.com/favicon.ico'
        }
    ] as CertificationItem[],
    experience: [
        {
            role: 'Jefe de Desarrollo',
            company: 'Una Solutions - Innovación & Transformación Digital',
            period: '2023 - Actualidad',
            subRoles: [
                {
                    title: 'Jefe de Desarrollo',
                    period: '2023 - Actualidad'
                },
                {
                    title: 'Analista Programador Senior',
                    period: '2020 - 2022'
                },
                {
                    title: 'Analista Programador',
                    period: '2018 - 2019'
                },
                {
                    title: 'Programador',
                    period: '2017 - 2018'
                }
            ],
            achievements: [
                'Liderazgo técnico y estratégico: Gestión del equipo de desarrollo, asignación de tareas, revisión de código, definición de prioridades y aseguramiento de entregas de alto impacto.',
                'Integraciones bancarias: Diseño e implementación de integraciones con BCP, Interbank, Scotiabank y BBVA para la recaudación multibanco, abarcando creación de tickets de pago, procesamiento de pagos, conciliación automática, gestión de transferencias y liquidaciones, así como la corrección y seguimiento de incidencias para asegurar procesos seguros, confiables y auditables.',
                'Optimización de infraestructura en GCP: Reducción de costos mediante ajuste de recursos, tuning de bases de datos, mejoras en rendimiento y automatización de despliegues.',
                'Gestión de servidores y bases de datos: Monitoreo continuo, análisis de rendimiento, actualización de versiones, planificación de capacidad y resolución de incidentes críticos.',
                'Propuesta y ejecución de mejoras: Identificación de oportunidades de optimización en procesos, arquitectura y flujos internos, apoyando la escalabilidad de los sistemas.',
                'Relación con clientes y áreas internas: Reuniones con clientes para levantar requerimientos, coordinación con soporte, ventas y operaciones para asegurar alineamiento y cumplimiento de objetivos.',
                'Desarrollo de alto nivel: Participación directa en la programación de los requerimientos más críticos o complejos.',
                'Gestión de roadmap y pipelines: Priorización de funcionalidades, planificación de sprints y seguimiento del ciclo de vida de cada proyecto.'
            ]
        },
        {
            role: 'Desarrollador Backend',
            company: 'Una Solutions - Innovación & Transformación Digital',
            period: '2015 - 2016',
            achievements: [
                'Programación de requerimientos.',
                'Mantenimientos de las opciones del proyecto SIEWEB, incidencias post producción, identificación de problemas y solución de estos.',
                'Administración de base de datos.'
            ]
        },
        {
            role: 'Programador Asistente',
            company: 'Media Marketing Lab',
            period: '2013 - 2014',
            achievements: [
                'Documentación de los sistemas Web.',
                'Soporte y mantenimiento de los sistemas Web.'
            ]
        }
    ] as ExperienceItem[],
    contact: [
        {
            label: 'Correo',
            value: 'renatompisconte@gmail.com',
            href: 'mailto:renatompisconte@gmail.com'
        },
        {
            label: 'LinkedIn',
            value: 'linkedin.com/in/sergio-renato-mendoza-pisconte',
            href: 'https://www.linkedin.com/in/sergio-renato-mendoza-pisconte-701687b2/'
        },
        {
            label: 'GitHub',
            value: 'github.com/SergioRe',
            href: 'https://github.com/SergioRe'
        }
    ] as ContactItem[]
  })
})
