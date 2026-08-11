'use client';

import type { Leccion, VideoContenido } from '../lib/types';

export function VideoLesson({
  leccion,
  onComplete,
}: {
  leccion: Leccion;
  onComplete: (id: string) => void;
}) {
  const contenido = leccion.contenido as VideoContenido;

  return (
    <div className="leccion-panel">
      <h2>{leccion.titulo}</h2>
      <div className="video-wrap">
        <iframe src={contenido.url} title={leccion.titulo} allowFullScreen />
      </div>
      {contenido.descripcion && <p>{contenido.descripcion}</p>}
      <button className="btn-primario" onClick={() => onComplete(leccion.id)}>
        Marcar como completado
      </button>
    </div>
  );
}
