'use client';

import { useMemo, useState } from 'react';
import { ModuleAccordion } from '../../../components/ModuleAccordion';
import { LessonView } from '../../../components/LessonView';
import { ProgressBar } from '../../../components/ProgressBar';
import type { Curso } from '../../../lib/types';

export function CoursePlayer({
  token,
  curso,
  progresoInicial,
  nombreAlumno,
  certificadoFolio,
}: {
  token: string;
  curso: Curso;
  progresoInicial: Record<string, boolean>;
  nombreAlumno: string;
  certificadoFolio: string | null;
}) {
  const todasLecciones = useMemo(() => curso.modulos.flatMap((m) => m.lecciones), [curso]);
  const [leccionActivaId, setLeccionActivaId] = useState<string>(todasLecciones[0]?.id);
  const [progreso, setProgreso] = useState(progresoInicial);
  const [folio, setFolio] = useState(certificadoFolio);
  const [generando, setGenerando] = useState(false);
  const [errorCertificado, setErrorCertificado] = useState<string | null>(null);

  const leccionActiva = todasLecciones.find((l) => l.id === leccionActivaId);
  const totalCompletado = Object.values(progreso).filter(Boolean).length;
  const porcentaje = todasLecciones.length ? Math.round((totalCompletado / todasLecciones.length) * 100) : 0;
  const cursoCompleto = porcentaje === 100;

  async function marcarCompletada(
    leccionId: string,
    extra?: { calificacion: number; aprobado: boolean; respuestas: Record<string, number> }
  ) {
    // En evaluaciones, solo se marca como completada si fue aprobada.
    const completar = !extra || extra.aprobado;
    if (completar) {
      setProgreso((prev) => ({ ...prev, [leccionId]: true }));
    }

    await fetch('/api/progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, leccionId, completar, extra }),
    });

    if (completar) {
      const siguienteIdx = todasLecciones.findIndex((l) => l.id === leccionId) + 1;
      if (siguienteIdx < todasLecciones.length) {
        setLeccionActivaId(todasLecciones[siguienteIdx].id);
      }
    }
  }

  async function solicitarCertificado() {
    setGenerando(true);
    setErrorCertificado(null);
    const res = await fetch('/api/certificate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token }),
    });
    const data = await res.json();
    setGenerando(false);
    if (data.folio) setFolio(data.folio);
    else setErrorCertificado(data.error || 'No se pudo generar el certificado.');
  }

  return (
    <div className="curso-layout">
      <aside className="curso-sidebar">
        <h1 className="curso-titulo">{curso.titulo}</h1>
        <p className="curso-alumno">Hola, {nombreAlumno}</p>
        <ProgressBar percent={porcentaje} />
        <p className="curso-porcentaje">{porcentaje}% completado</p>
        <nav>
          {curso.modulos.map((m) => (
            <ModuleAccordion
              key={m.id}
              modulo={m}
              progreso={progreso}
              leccionActivaId={leccionActivaId}
              onSelect={setLeccionActivaId}
            />
          ))}
        </nav>
      </aside>

      <main className="curso-contenido">
        {leccionActiva && <LessonView leccion={leccionActiva} onComplete={marcarCompletada} />}

        {cursoCompleto && (
          <div className="certificado-cta">
            {folio ? (
              <a className="btn-primario" href={`/certificado/${folio}`}>
                Ver mi certificado
              </a>
            ) : (
              <>
                <button className="btn-primario" onClick={solicitarCertificado} disabled={generando}>
                  {generando ? 'Generando certificado…' : 'Generar mi certificado'}
                </button>
                {errorCertificado && <p className="resultado-fail">{errorCertificado}</p>}
              </>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
