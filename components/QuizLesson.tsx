'use client';

import { useState } from 'react';
import type { Leccion, QuizContenido } from '../lib/types';

export function QuizLesson({
  leccion,
  onComplete,
}: {
  leccion: Leccion;
  onComplete: (id: string, extra?: { calificacion: number; aprobado: boolean; respuestas: Record<string, number> }) => void;
}) {
  const contenido = leccion.contenido as QuizContenido;
  const [respuestas, setRespuestas] = useState<Record<string, number>>({});
  const [resultado, setResultado] = useState<{ calificacion: number; aprobado: boolean } | null>(null);

  function enviar() {
    let correctas = 0;
    contenido.preguntas.forEach((p) => {
      if (respuestas[p.id] === p.respuestaCorrecta) correctas++;
    });
    const calificacion = Math.round((correctas / contenido.preguntas.length) * 100);
    const aprobado = calificacion >= contenido.porcentajeAprobatorio;
    setResultado({ calificacion, aprobado });
    onComplete(leccion.id, { calificacion, aprobado, respuestas });
  }

  return (
    <div className="leccion-panel">
      <h2>{leccion.titulo}</h2>

      {contenido.preguntas.map((p) => (
        <fieldset key={p.id} className="quiz-pregunta">
          <legend>{p.pregunta}</legend>
          {p.opciones.map((op, idx) => (
            <label key={idx} className="quiz-opcion">
              <input
                type="radio"
                name={p.id}
                checked={respuestas[p.id] === idx}
                onChange={() => setRespuestas({ ...respuestas, [p.id]: idx })}
              />
              {op}
            </label>
          ))}
        </fieldset>
      ))}

      <button className="btn-primario" onClick={enviar}>
        Enviar respuestas
      </button>

      {resultado && (
        <p className={resultado.aprobado ? 'resultado-ok' : 'resultado-fail'}>
          {resultado.aprobado
            ? `¡Aprobado! Calificación: ${resultado.calificacion}%`
            : `No alcanzaste el mínimo (${resultado.calificacion}%). Puedes intentarlo de nuevo.`}
        </p>
      )}
    </div>
  );
}
