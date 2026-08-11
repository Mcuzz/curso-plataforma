export type LeccionTipo = 'video' | 'texto' | 'evaluacion';

export interface VideoContenido {
  url: string; // URL de embed, ej. https://www.youtube.com/embed/XXXXX
  descripcion?: string;
}

export interface TextoContenido {
  html: string;
}

export interface QuizPregunta {
  id: string;
  pregunta: string;
  opciones: string[];
  respuestaCorrecta: number; // índice de la opción correcta
}

export interface QuizContenido {
  preguntas: QuizPregunta[];
  porcentajeAprobatorio: number; // ej. 80
}

export interface Leccion {
  id: string;
  titulo: string;
  tipo: LeccionTipo;
  contenido: VideoContenido | TextoContenido | QuizContenido;
  orden: number;
}

export interface Modulo {
  id: string;
  titulo: string;
  orden: number;
  lecciones: Leccion[];
}

export interface Curso {
  id: string;
  slug: string;
  titulo: string;
  descripcion: string;
  portada_url?: string;
  modulos: Modulo[];
}
