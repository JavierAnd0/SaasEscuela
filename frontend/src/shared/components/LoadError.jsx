import { AlertCircle } from 'lucide-react';

/** Error de carga con reintento: reemplaza al estado vacío para no decir "no hay datos" cuando falló la carga. */
export default function LoadError({ message, onRetry }) {
  return (
    <div role="alert" className="text-center py-12 px-4">
      <AlertCircle size={32} className="mx-auto mb-2 text-red-400" />
      <p className="text-sm text-gray-700">{message}</p>
      <button type="button" onClick={onRetry} className="btn-secondary mt-3">Reintentar</button>
    </div>
  );
}
