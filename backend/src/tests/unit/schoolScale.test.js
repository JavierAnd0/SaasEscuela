'use strict';

const { buildReportCardHtml } = require('../../presentation/report-cards/reportCardTemplate');
const { GenerateCommentsUseCase } = require('../../application/comments/GenerateCommentsUseCase');

// Como la entrega PostgreSQL: los decimales llegan en texto.
const siee = {
  level_superior_min: '4.8', level_superior_name: 'Excelente',
  level_alto_min: '3.5',     level_alto_name: 'Sobresaliente',
  level_basico_min: '3.2',   level_basico_name: 'Aceptable',
  level_bajo_name: 'Insuficiente',
};

describe('escala del colegio en boletines y comentarios', () => {
  const html = (escala) => buildReportCardHtml({
    school: { name: 'Colegio' }, siee: escala, student: {}, classroom: {}, period: {},
    subjects: [{ name: 'Inglés', grade_value: '3.1' }], periodAverage: '3.6',
  });

  test('el boletín usa los niveles del colegio', () => {
    expect(html(siee)).toContain('Sobresaliente');
    expect(html(siee)).toContain('Insuficiente');
    expect(html(siee)).not.toContain('Básico');
  });

  test('sin configuración, el boletín usa la escala nacional', () => {
    expect(html(undefined)).toContain('Básico');
    expect(html(undefined)).not.toContain('Bajo');
  });

  test('el comentario usa los niveles del colegio', async () => {
    const generateComment = jest.fn().mockResolvedValue('ok');
    await new GenerateCommentsUseCase({
      findClassroomWithGradeLevel: async () => ({}),
      findPeriod: async () => ({ name: 'P1' }),
      findSummariesWithStudents: async () => [{ student_id: 1, period_average: '3.6' }],
      findGradesWithSubjects: async () => [
        { student_id: 1, subject_name: 'Lenguaje', grade_value: '3.6' },
        { student_id: 1, subject_name: 'Inglés', grade_value: '3.1' },
      ],
      findSieeConfig: async () => siee,
      upsertComments: async () => {},
    }, { generateComment }).execute({ schoolId: 1, classroomId: 1, periodId: 1 });

    const prompt = generateComment.mock.calls[0][0];
    expect(prompt).toContain('Desempeño Sobresaliente');
    expect(prompt).toContain('sobresalientes: Lenguaje');
    expect(prompt).toContain('dificultad: Inglés');
  });
});
