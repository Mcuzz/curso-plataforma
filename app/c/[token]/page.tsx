import { notFound } from 'next/navigation';
import { createServiceClient } from '../../../lib/supabase/server';
import { CoursePlayer } from './CoursePlayer';

export default async function CursoPage({ params }: { params: { token: string } }) {
  const supabase = createServiceClient();

  const { data: inscripcion } = await supabase
    .from('inscripciones')
    .select('*, cursos(*)')
    .eq('token', params.token)
    .single();

  if (!inscripcion) notFound();

  const { data: modulos } = await supabase
    .from('modulos')
    .select('*, lecciones(*)')
    .eq('curso_id', inscripcion.curso_id)
    .order('orden');

  const { data: progresoRows } = await supabase
    .from('progreso')
    .select('leccion_id, completada')
    .eq('inscripcion_id', inscripcion.id);

  const progreso: Record<string, boolean> = {};
  (progresoRows || []).forEach((p) => {
    progreso[p.leccion_id] = p.completada;
  });

  const { data: certificado } = await supabase
    .from('certificados')
    .select('folio')
    .eq('inscripcion_id', inscripcion.id)
    .maybeSingle();

  const modulosOrdenados = (modulos || [])
    .map((m: any) => ({
      ...m,
      lecciones: (m.lecciones || []).sort((a: any, b: any) => a.orden - b.orden),
    }))
    .sort((a: any, b: any) => a.orden - b.orden);

  return (
    <CoursePlayer
      token={params.token}
      curso={{ ...inscripcion.cursos, modulos: modulosOrdenados }}
      progresoInicial={progreso}
      nombreAlumno={inscripcion.nombre_alumno}
      certificadoFolio={certificado?.folio ?? null}
    />
  );
}
