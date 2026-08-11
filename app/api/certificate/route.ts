import { NextResponse } from 'next/server';
import { randomBytes } from 'crypto';
import { createServiceClient } from '../../../lib/supabase/server';

export async function POST(req: Request) {
  const { token } = await req.json();
  const supabase = createServiceClient();

  const { data: inscripcion } = await supabase
    .from('inscripciones')
    .select('*, cursos(titulo)')
    .eq('token', token)
    .single();

  if (!inscripcion) {
    return NextResponse.json({ error: 'Inscripción no encontrada' }, { status: 404 });
  }

  // 1) Verificar que todas las lecciones del curso estén completadas.
  const { data: modulos } = await supabase
    .from('modulos')
    .select('id, lecciones(id, tipo)')
    .eq('curso_id', inscripcion.curso_id);

  const todasLecciones = (modulos || []).flatMap((m: any) => m.lecciones || []);

  const { data: progresoRows } = await supabase
    .from('progreso')
    .select('leccion_id, completada')
    .eq('inscripcion_id', inscripcion.id);

  const completadas = new Set((progresoRows || []).filter((p) => p.completada).map((p) => p.leccion_id));
  const todasCompletas = todasLecciones.every((l: any) => completadas.has(l.id));

  // 2) Verificar que todas las evaluaciones tengan un intento aprobado.
  const evaluaciones = todasLecciones.filter((l: any) => l.tipo === 'evaluacion');

  const { data: intentos } = await supabase
    .from('intentos_evaluacion')
    .select('leccion_id, aprobado')
    .eq('inscripcion_id', inscripcion.id)
    .eq('aprobado', true);

  const aprobadas = new Set((intentos || []).map((i) => i.leccion_id));
  const todasAprobadas = evaluaciones.every((e: any) => aprobadas.has(e.id));

  if (!todasCompletas || !todasAprobadas) {
    return NextResponse.json(
      { error: 'Aún no cumples los requisitos para el certificado (faltan lecciones o evaluaciones por aprobar).' },
      { status: 400 }
    );
  }

  // 3) Si ya existe un certificado, regresarlo (idempotente).
  const { data: existente } = await supabase
    .from('certificados')
    .select('folio')
    .eq('inscripcion_id', inscripcion.id)
    .maybeSingle();

  if (existente) return NextResponse.json({ folio: existente.folio });

  const folio = randomBytes(5).toString('hex').toUpperCase();

  const { error } = await supabase.from('certificados').insert({
    inscripcion_id: inscripcion.id,
    folio,
  });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ folio });
}
