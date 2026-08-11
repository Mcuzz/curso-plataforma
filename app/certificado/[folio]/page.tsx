import { notFound } from 'next/navigation';
import { createServiceClient } from '../../../lib/supabase/server';
import { CertificateCard } from '../../../components/CertificateCard';
import { PrintButton } from '../../../components/PrintButton';

export default async function CertificadoPage({ params }: { params: { folio: string } }) {
  const supabase = createServiceClient();

  const { data: certificado } = await supabase
    .from('certificados')
    .select('*, inscripciones(nombre_alumno, cursos(titulo))')
    .eq('folio', params.folio)
    .single();

  if (!certificado) notFound();

  const fecha = new Date(certificado.emitido_en).toLocaleDateString('es-MX', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="certificado-pagina">
      <CertificateCard
        nombreAlumno={certificado.inscripciones.nombre_alumno}
        cursoTitulo={certificado.inscripciones.cursos.titulo}
        folio={certificado.folio}
        fecha={fecha}
      />
      <div className="certificado-acciones">
        <a className="btn-secundario" href={`/api/certificate/pdf?folio=${certificado.folio}`}>
          Descargar PDF
        </a>
        <a className="btn-secundario" href={`/api/certificate/png?folio=${certificado.folio}`}>
          Descargar PNG
        </a>
        <PrintButton />
      </div>
    </div>
  );
}
