'use client';

export function PrintButton() {
  return (
    <button className="btn-secundario" onClick={() => window.print()}>
      Imprimir
    </button>
  );
}
