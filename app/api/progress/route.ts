import { NextResponse } from 'next/server';
import { createServiceClient } from '../../../lib/supabase/server';

export async function POST(req: Request) {
  const { token, leccionId, completar, extra } = await req.json();
  const supabase = createServiceClient();

  const { data: inscripcion } = await supabase
    .from('inscripciones')
    .select('id')
    .eq('token', token)
    .single();

  if (!inscripcion) {
    return NextResponse.json({ error: 'Inscripción no encontrada' }, { status: 404 });
  }

  if (completar) {
    const { error } = await supabase.from('progreso').upsert(
      {
        inscripcion_id: inscripcion.id,
        leccion_id: leccionId,
        completada: true,
        completada_en: new Date().toISOString(),
      },
      { onConflict: 'inscripcion_id,leccion_id' }
    );
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (extra?.calificacion !== undefined) {
    const { error: intentoError } = await supabase.from('intentos_evaluacion').insert({
      inscripcion_id: inscripcion.id,
      leccion_id: leccionId,
      respuestas: extra.respuestas || {},
      calificacion: extra.calificacion,
      aprobado: extra.aprobado,
    });
    if (intentoError) return NextResponse.json({ error: intentoError.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
