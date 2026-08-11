import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import { createServiceClient } from '../../../../lib/supabase/server';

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
  const fecha = new Date(certificado.emitido_en).toLocaleDateString('es-MX', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([842, 595]); // A4 horizontal
  const fontTitulo = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);
  const fontTexto = await pdfDoc.embedFont(StandardFonts.Helvetica);

  const dorado = rgb(0.71, 0.53, 0.18);
  const teal = rgb(0.12, 0.44, 0.39);
  const tinta = rgb(0.11, 0.12, 0.15);
  const gris = rgb(0.42, 0.43, 0.45);

  page.drawRectangle({ x: 20, y: 20, width: 802, height: 555, borderColor: dorado, borderWidth: 3 });

  const eyebrow = 'CERTIFICADO DE FINALIZACIÓN';
  page.drawText(eyebrow, {
    x: 421 - fontTexto.widthOfTextAtSize(eyebrow, 13) / 2,
    y: 480,
    size: 13,
    font: fontTexto,
    color: dorado,
  });

  page.drawText(nombre, {
    x: 421 - fontTitulo.widthOfTextAtSize(nombre, 34) / 2,
    y: 400,
    size: 34,
    font: fontTitulo,
    color: tinta,
  });

  const linea = 'ha completado satisfactoriamente el curso';
  page.drawText(linea, {
    x: 421 - fontTexto.widthOfTextAtSize(linea, 14) / 2,
    y: 350,
    size: 14,
    font: fontTexto,
    color: gris,
  });

  page.drawText(tituloCurso, {
    x: 421 - fontTitulo.widthOfTextAtSize(tituloCurso, 22) / 2,
    y: 305,
    size: 22,
    font: fontTitulo,
    color: teal,
  });

  page.drawText(`Folio: ${certificado.folio}`, { x: 60, y: 55, size: 11, font: fontTexto, color: gris });
  page.drawText(fecha, {
    x: 782 - fontTexto.widthOfTextAtSize(fecha, 11),
    y: 55,
    size: 11,
    font: fontTexto,
    color: gris,
  });

  const bytes = await pdfDoc.save();

  return new Response(Buffer.from(bytes), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename="certificado-${certificado.folio}.pdf"`,
    },
  });
}
