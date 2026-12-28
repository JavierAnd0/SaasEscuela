import { useEffect, useReducer, useState } from 'react';
import { geoApi } from '../api/geo.api';

/**
 * Selector encadenado Departamento → Municipio (Colombia / DIVIPOLA).
 *
 * Controlado por códigos DANE. Al cambiar el departamento, el municipio se resetea.
 *
 * @param {object} props
 * @param {string} props.departmentCode      - código DANE de 2 dígitos ('' si nada)
 * @param {string} props.municipalityCode    - código DANE de 5 dígitos ('' si nada)
 * @param {boolean} [props.disabled]
 * @param {(v: {departmentCode, departmentName, municipalityCode, municipalityName}) => void} props.onChange
 */
export default function DepartmentMunicipalitySelect({
  departmentCode = '',
  municipalityCode = '',
  disabled = false,
  onChange,
}) {
  const [departments,   setDepartments]   = useState([]);
  const [municipalities, setMunicipalities] = useState([]);
  const [loadingDepts,  setLoadingDepts]  = useState(true);
  const [loadingMunis,  setLoadingMunis]  = useState(false);
  const [deptsError,    setDeptsError]    = useState(false);
  const [munisError,    setMunisError]    = useState(false);
  const [attempt, retry] = useReducer(n => n + 1, 0); // cambia para volver a cargar

  // Departamentos (una vez)
  useEffect(() => {
    let alive = true;
    setLoadingDepts(true);
    setDeptsError(false);
    geoApi.getDepartments()
      .then(({ data }) => { if (alive) setDepartments(data.data || []); })
      .catch(() => { if (alive) { setDepartments([]); setDeptsError(true); } })
      .finally(() => { if (alive) setLoadingDepts(false); });
    return () => { alive = false; };
  }, [attempt]);

  // Municipios según el departamento seleccionado
  useEffect(() => {
    setMunisError(false);
    if (!departmentCode) { setMunicipalities([]); return; }
    let alive = true;
    setLoadingMunis(true);
    geoApi.getMunicipalities(departmentCode)
      .then(({ data }) => { if (alive) setMunicipalities(data.data || []); })
      .catch(() => { if (alive) { setMunicipalities([]); setMunisError(true); } })
      .finally(() => { if (alive) setLoadingMunis(false); });
    return () => { alive = false; };
  }, [departmentCode, attempt]);

  const handleDept = (e) => {
    const code = e.target.value;
    const dept = departments.find((d) => d.code === code);
    onChange({
      departmentCode:    code,
      departmentName:    dept?.name || '',
      municipalityCode:  '',
      municipalityName:  '',
    });
  };

  const handleMuni = (e) => {
    const code = e.target.value;
    const muni = municipalities.find((m) => m.code === code);
    const dept = departments.find((d) => d.code === departmentCode);
    onChange({
      departmentCode,
      departmentName:   dept?.name || '',
      municipalityCode: code,
      municipalityName: muni?.name || '',
    });
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div>
        <label htmlFor="department-municipality-select-departamento" className="block text-sm font-medium text-gray-700 mb-1">Departamento</label>
        <select id="department-municipality-select-departamento"
          value={departmentCode}
          onChange={handleDept}
          disabled={disabled || loadingDepts}
          className="input"
        >
          <option value="">{loadingDepts ? 'Cargando…' : 'Seleccione…'}</option>
          {departments.map((d) => (
            <option key={d.code} value={d.code}>{d.name}</option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="department-municipality-select-municipio" className="block text-sm font-medium text-gray-700 mb-1">Municipio</label>
        <select id="department-municipality-select-municipio"
          value={municipalityCode}
          onChange={handleMuni}
          disabled={disabled || !departmentCode || loadingMunis}
          className="input"
        >
          <option value="">
            {!departmentCode ? 'Elija un departamento' : loadingMunis ? 'Cargando…' : 'Seleccione…'}
          </option>
          {municipalities.map((m) => (
            <option key={m.code} value={m.code}>{m.name}</option>
          ))}
        </select>
      </div>

      {(deptsError || munisError) && (
        <p role="alert" className="sm:col-span-2 text-xs text-red-600">
          No se pudieron cargar los {deptsError ? 'departamentos' : 'municipios'}.{' '}
          <button type="button" onClick={retry} className="underline font-medium">Reintentar</button>
        </p>
      )}
    </div>
  );
}
