import type { NuevoCurso } from '../../lib/content/courseBuilder';

/**
 * PLANTILLA: copia este archivo, cambia el contenido y agrégalo a
 * scripts/seed.ts para publicar un curso nuevo. No necesitas tocar
 * ninguna otra parte del código.
 */
export const cursoEjemplo: NuevoCurso = {
  slug: 'curso-de-ejemplo',
  titulo: 'Curso de ejemplo',
  descripcion: 'Curso de demostración para probar la estructura de módulos, lecciones y evaluación.',
  modulos: [
    {
      titulo: 'Módulo 1: Introducción',
      lecciones: [
        {
          titulo: 'Bienvenida al curso',
          tipo: 'video',
          contenido: {
            url: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
            descripcion: 'Un vistazo general a lo que aprenderás.',
          },
        },
        {
          titulo: '¿Qué vas a aprender?',
          tipo: 'texto',
          contenido: {
            html: '<p>En este curso cubriremos los fundamentos paso a paso, con ejemplos prácticos en cada módulo.</p>',
          },
        },
        {
          titulo: 'Evaluación del módulo 1',
          tipo: 'evaluacion',
          contenido: {
            porcentajeAprobatorio: 80,
            preguntas: [
              {
                id: 'p1',
                pregunta: '¿Cuál es el propósito principal de este módulo?',
                opciones: ['Entretener', 'Dar contexto inicial', 'Evaluar conocimientos previos'],
                respuestaCorrecta: 1,
              },
            ],
          },
        },
      ],
    },
    {
      titulo: 'Módulo 2: Profundizando',
      lecciones: [
        {
          titulo: 'Conceptos clave',
          tipo: 'texto',
          contenido: { html: '<p>Aquí desarrollarías el contenido central del curso.</p>' },
        },
        {
          titulo: 'Evaluación final',
          tipo: 'evaluacion',
          contenido: {
            porcentajeAprobatorio: 80,
            preguntas: [
              {
                id: 'p1',
                pregunta: 'Pregunta de ejemplo para la evaluación final.',
                opciones: ['Opción A', 'Opción B', 'Opción C'],
                respuestaCorrecta: 0,
              },
            ],
          },
        },
      ],
    },
  ],
};
