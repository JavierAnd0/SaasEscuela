'use strict';

const { buildAttendanceMatrix } = require('../../application/attendance/attendanceMatrix');
const { AttendanceMatrixQuerySchema } = require('../../presentation/attendance/attendance.schema');

describe('buildAttendanceMatrix', () => {
  const students = [{ id: 'a', last_name: 'Arias' }, { id: 'b', last_name: 'Bernal' }];

  test('ordena las fechas, codifica estados y calcula totales', () => {
    const { dates, rows } = buildAttendanceMatrix(students, [
      { student_id: 'a', date: '2026-02-03', status: 'absent_unjustified' },
      { student_id: 'a', date: '2026-02-01', status: 'present' },
      { student_id: 'a', date: '2026-02-03', status: 'late' },
    ]);

    expect(dates).toEqual(['2026-02-01', '2026-02-03']);
    expect(rows[0]).toMatchObject({
      last_name: 'Arias', days: { '2026-02-01': 'P', '2026-02-03': 'AI/T' },
      present: 1, late: 1, absent_justified: 0, absent_unjustified: 1, rate: 33.3,
    });
  });

  test('estudiante sin registros sale con la fila vacía y sin porcentaje', () => {
    const { dates, rows } = buildAttendanceMatrix(students, []);
    expect(dates).toEqual([]);
    expect(rows[1]).toMatchObject({ last_name: 'Bernal', days: {}, rate: null });
  });
});

describe('AttendanceMatrixQuerySchema', () => {
  const classroomId = '3f0c2f0e-8f3a-4c1e-9a53-0d6f3c1b2a10';
  const ok = (q) => AttendanceMatrixQuerySchema.safeParse({ classroomId, ...q }).success;

  test('exige período o año y mes', () => {
    expect(ok({ periodId: classroomId })).toBe(true);
    expect(ok({ year: '2026', month: '2' })).toBe(true);
    expect(ok({ year: '2026' })).toBe(false);
    expect(ok({})).toBe(false);
  });
});
