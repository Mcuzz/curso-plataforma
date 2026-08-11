import { ImageResponse } from 'next/og';
import { createServiceClient } from '../../../../lib/supabase/server';

export const runtime = 'edge';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const folio = searchParams.get('folio');
  const supabase = createServiceClient();

  const { data: certificado } = await supabase
    .from('certificados')
    .select('*, inscripciones(nombre_alumno, cursos(titulo))')
    .eq('folio', folio)
    .single();

  if (!certificado) return new Response('No encontrado', { status: 404 });

  const nombre = certificado.inscripciones.nombre_alumno;
  const tituloCurso = certificado.inscripciones.cursos.titulo;
  const fecha = new Date(certificado.emitido_en).toLocaleDateString('es-MX');

  return new ImageResponse(
    (
      <div
        style={{
          width: 1200,
          height: 848,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#FAF8F5',
          border: '14px solid #B5872F',
        }}
      >
        <div style={{ fontSize: 20, letterSpacing: 4, color: '#B5872F', display: 'flex' }}>
          CERTIFICADO DE FINALIZACIÓN
        </div>
        <div style={{ fontSize: 60, color: '#1B1E27', margin: '24px 0', display: 'flex' }}>{nombre}</div>
        <div style={{ fontSize: 24, color: '#6B6D74', display: 'flex' }}>
          ha completado satisfactoriamente el curso
        </div>
        <div style={{ fontSize: 38, color: '#1F6F63', margin: '20px 0', display: 'flex' }}>{tituloCurso}</div>
        <div style={{ display: 'flex', gap: 60, marginTop: 40, fontSize: 18, color: '#6B6D74' }}>
          <div style={{ display: 'flex' }}>Folio: {certificado.folio}</div>
          <div style={{ display: 'flex' }}>{fecha}</div>
        </div>
      </div>
    ),
    { width: 1200, height: 848 }
  );
}
