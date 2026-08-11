import 'dotenv/config';
import { publicarCurso, inscribirAlumno } from '../lib/content/courseBuilder';
import { cursoEjemplo } from '../content/courses/curso-ejemplo';

// Para agregar más cursos, solo importa su archivo de contenido
// aquí y agrégalo a este arreglo.
const cursos = [cursoEjemplo];

async function main() {
  for (const curso of cursos) {
    const row = await publicarCurso(curso);
    console.log(`✔ Curso publicado: ${row.titulo} (${row.slug})`);
  }

  // Ejemplo: cómo generar un link de acceso para un alumno.
  // Descomenta y ajusta cuando quieras inscribir a alguien real,
  // o hazlo desde un panel/script aparte.
  //
  // const inscripcion = await inscribirAlumno('curso-de-ejemplo', 'Nombre del alumno');
  // console.log('Link para el alumno:', inscripcion.link);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
