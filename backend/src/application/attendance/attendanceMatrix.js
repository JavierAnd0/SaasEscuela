'use strict';

const CODES = { present: 'P', late: 'T', absent_justified: 'AJ', absent_unjustified: 'AI' };

/**
 * Arma la matriz estudiante × fecha de la exportación de asistencia.
 * Si un día tiene varios registros (varias materias) la celda los une: "P/AI".
 *
 * @param {{ id: string }[]} students - en el orden en que deben salir
 * @param {{ student_id: string, date: string, status: string }[]} records
 * @returns {{ dates: string[], rows: object[] }}
 */
function buildAttendanceMatrix(students, records) {
  const dates = [...new Set(records.map(r => r.date))].sort();
  const rowById = new Map(students.map(s => [s.id, {
    ...s, days: {}, present: 0, late: 0, absent_justified: 0, absent_unjustified: 0, rate: null,
  }]));

  for (const { student_id, date, status } of records) {
    const row = rowById.get(student_id);
    row.days[date] = row.days[date] ? `${row.days[date]}/${CODES[status]}` : CODES[status];
    row[status]++;
  }

  const rows = [...rowById.values()];
  for (const row of rows) {
    const total = row.present + row.late + row.absent_justified + row.absent_unjustified;
    if (total) row.rate = Math.round((row.present * 1000) / total) / 10;
  }
  return { dates, rows };
}

module.exports = { buildAttendanceMatrix };
