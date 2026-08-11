'use client';

import { useState } from 'react';
import type { Modulo } from '../lib/types';

export function ModuleAccordion({
  modulo,
  progreso,
  leccionActivaId,
  onSelect,
}: {
  modulo: Modulo;
  progreso: Record<string, boolean>;
  leccionActivaId: string | null;
  onSelect: (id: string) => void;
}) {
  const [abierto, setAbierto] = useState(true);
  const completadas = modulo.lecciones.filter((l) => progreso[l.id]).length;

  return (
    <div className="modulo">
      <button className="modulo-header" onClick={() => setAbierto(!abierto)} aria-expanded={abierto}>
        <span>{modulo.titulo}</span>
        <span className="modulo-contador">
          {completadas}/{modulo.lecciones.length}
        </span>
      </button>

      {abierto && (
        <ul className="leccion-lista">
          {modulo.lecciones.map((lec) => (
            <li key={lec.id}>
              <button
                className={`leccion-item ${lec.id === leccionActivaId ? 'activa' : ''} ${
                  progreso[lec.id] ? 'completada' : ''
                }`}
                onClick={() => onSelect(lec.id)}
              >
                <span className="leccion-check">{progreso[lec.id] ? '✓' : ''}</span>
                <span>{lec.titulo}</span>
                <span className="leccion-tipo">
                  {lec.tipo === 'video' ? '▶' : lec.tipo === 'evaluacion' ? '?' : '≡'}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
