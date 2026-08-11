export function CertificateCard({
  nombreAlumno,
  cursoTitulo,
  folio,
  fecha,
}: {
  nombreAlumno: string;
  cursoTitulo: string;
  folio: string;
  fecha: string;
}) {
  return (
    <div className="certificado">
      <div className="certificado-borde">
        <p className="certificado-eyebrow">Certificado de finalización</p>
        <h1 className="certificado-nombre">{nombreAlumno}</h1>
        <p className="certificado-texto">ha completado satisfactoriamente el curso</p>
        <h2 className="certificado-curso">{cursoTitulo}</h2>
        <div className="certificado-pie">
          <span>Folio: {folio}</span>
          <span>{fecha}</span>
        </div>
      </div>
    </div>
  );
}
