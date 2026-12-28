import useAuthStore from '../../auth/store/auth.store';

/**
 * Devuelve una función nota → { key, label, cls } según la escala SIEE del colegio.
 * Da null si no hay nota o si la escala aún no ha cargado.
 * Los valores por defecto son los de `backend/src/domain/shared/colombianScale.js`.
 */
export function useGradeLevel() {
  const siee = useAuthStore((s) => s.siee);

  return (value) => {
    const v = parseFloat(value);
    if (isNaN(v) || !siee) return null;
    if (v >= (siee.level_superior_min ?? 4.6)) return { key: 'SUPERIOR', label: siee.level_superior_name ?? 'Superior', cls: 'badge-superior' };
    if (v >= (siee.level_alto_min ?? 4.0))     return { key: 'ALTO',     label: siee.level_alto_name ?? 'Alto',         cls: 'badge-alto' };
    if (v >= (siee.level_basico_min ?? 3.0))   return { key: 'BASICO',   label: siee.level_basico_name ?? 'Básico',     cls: 'badge-basico' };
    return                                            { key: 'BAJO',     label: siee.level_bajo_name ?? 'Bajo',         cls: 'badge-bajo' };
  };
}

export default function GradeLevelBadge({ value }) {
  const level = useGradeLevel()(value);
  if (!level) return <span className="text-gray-500 text-xs">—</span>;
  return <span className={level.cls}>{level.label}</span>;
}
