'use client';

import type { Leccion } from '../lib/types';
import { VideoLesson } from './VideoLesson';
import { TextLesson } from './TextLesson';
import { QuizLesson } from './QuizLesson';

export function LessonView({
  leccion,
  onComplete,
}: {
  leccion: Leccion;
  onComplete: (leccionId: string, extra?: { calificacion: number; aprobado: boolean; respuestas: Record<string, number> }) => void;
}) {
  if (leccion.tipo === 'video') return <VideoLesson leccion={leccion} onComplete={onComplete} />;
  if (leccion.tipo === 'texto') return <TextLesson leccion={leccion} onComplete={onComplete} />;
  return <QuizLesson leccion={leccion} onComplete={onComplete} />;
}
