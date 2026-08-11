import { randomBytes } from 'crypto';
import { createServiceClient } from '../supabase/server';
import type { LeccionTipo } from '../types';

/**
 * ---------------------------------------------------------------
 *  ESTE ARCHIVO ES EL "MOTOR" DEL SITIO. NO SE TOCA PARA AGREGAR
 *  CURSOS NUEVOS. Para agregar un curso nuevo, crea un archivo en
 *  /content/courses/tu-curso.ts con esta forma y corre `npm run seed`.
 * ---------------------------------------------------------------
 */

export interface NuevaLeccion {
  titulo: string;
  tipo: LeccionTipo;
  contenido: unknown;
}

export interface NuevoModulo {
  titulo: string;
  lecciones: NuevaLeccion[];
}

export interface NuevoCurso {
  slug: string;
  titulo: string;
  descripcion: string;
  portada_url?: string;
  modulos: NuevoModulo[];
}

/**
 * Crea o actualiza un curso completo (con sus módulos y lecciones)
 * a partir de un objeto de contenido. Es seguro correrlo varias veces:
 * si el curso (por slug) ya existe, actualiza sus datos y vuelve a
 * insertar módulos/lecciones desde cero.
 */
export async function publicarCurso(curso: NuevoCurso) {
  const supabase = createServiceClient();

  const { data: cursoRow, error } = await supabase
    .from('cursos')
    .upsert(
      {
        slug: curso.slug,
        titulo: curso.titulo,
        descripcion: curso.descripcion,
        portada_url: curso.portada_url,
      },
      { onConflict: 'slug' }
    )
    .select()
    .single();

  if (error) throw error;

  // Limpiamos módulos/lecciones anteriores de este curso para poder
  // re-publicar sin duplicar contenido (el progreso de alumnos NO se
  // toca, vive en otra tabla ligada a inscripciones).
  await supabase.from('modulos').delete().eq('curso_id', cursoRow.id);

  for (let i = 0; i < curso.modulos.length; i++) {
    const mod = curso.modulos[i];

    const { data: moduloRow, error: modError } = await supabase
      .from('modulos')
      .insert({ curso_id: cursoRow.id, titulo: mod.titulo, orden: i })
      .select()
      .single();

    if (modError) throw modError;

    const leccionesPayload = mod.lecciones.map((lec, j) => ({
      modulo_id: moduloRow.id,
      titulo: lec.titulo,
      tipo: lec.tipo,
      contenido: lec.contenido,
      orden: j,
    }));

    const { error: lecError } = await supabase.from('lecciones').insert(leccionesPayload);
    if (lecError) throw lecError;
  }

  return cursoRow;
}

/**
 * Genera un link de acceso único (sin necesidad de cuenta) para un
 * alumno. Regresa el token y el link listo para mandar por WhatsApp
 * o correo.
 */
export async function inscribirAlumno(cursoSlug: string, nombreAlumno: string, correoAlumno?: string) {
  const supabase = createServiceClient();

  const { data: curso, error: cursoError } = await supabase
    .from('cursos')
    .select('id')
    .eq('slug', cursoSlug)
    .single();

  if (cursoError || !curso) throw new Error(`Curso "${cursoSlug}" no encontrado`);

  const token = randomBytes(8).toString('hex'); // 16 caracteres, difícil de adivinar

  const { data, error } = await supabase
    .from('inscripciones')
    .insert({ curso_id: curso.id, token, nombre_alumno: nombreAlumno, correo_alumno: correoAlumno })
    .select()
    .single();

  if (error) throw error;

  return { ...data, link: `/c/${token}` };
}
