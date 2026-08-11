'use client';

import type { Leccion, TextoContenido } from '../lib/types';

export function TextLesson({
  leccion,
  onComplete,
}: {
  leccion: Leccion;
  onComplete: (id: string) => void;
}) {
  const contenido = leccion.contenido as TextoContenido;

  return (
    <div className="leccion-panel">
      <h2>{leccion.titulo}</h2>
      <div className="texto-contenido" dangerouslySetInnerHTML={{ __html: contenido.html }} />
      <button className="btn-primario" onClick={() => onComplete(leccion.id)}>
        Marcar como completado
      </button>
    </div>
  );
}
