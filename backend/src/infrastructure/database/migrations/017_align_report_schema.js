'use strict';

/**
 * Migration 017: Agrega las columnas que consolidación, comentarios, boletines
 * y entregas ya usaban en sus consultas pero que nunca se crearon.
 *
 * - student_period_summary.academic_year_id
 * - report_card_comments.classroom_id / edited_by
 * - report_cards.classroom_id / status  (pending | generated | delivered)
 * - delivery_logs.period_id + único (student_id, period_id, channel), que exige el upsert
 */

/** Grupo del estudiante en el año del período: el de la consolidación o, si no hay, el de su matrícula. */
const backfillClassroom = (table) => `
  UPDATE ${table} AS x
  SET classroom_id = COALESCE(
    (SELECT sps.classroom_id
       FROM student_period_summary sps
      WHERE sps.student_id = x.student_id AND sps.period_id = x.period_id),
    (SELECT sc.classroom_id
       FROM student_classroom sc
       JOIN periods p ON p.academic_year_id = sc.academic_year_id
      WHERE p.id = x.period_id AND sc.student_id = x.student_id
      ORDER BY (sc.enrollment_status = 'active') DESC, sc.created_at DESC
      LIMIT 1)
  )
`;

exports.up = async (knex) => {
  await knex.schema.alterTable('student_period_summary', (t) => {
    t.uuid('academic_year_id').references('id').inTable('academic_years');
  });
  await knex.raw(`
    UPDATE student_period_summary sps
    SET academic_year_id = p.academic_year_id
    FROM periods p
    WHERE p.id = sps.period_id
  `);

  await knex.schema.alterTable('report_card_comments', (t) => {
    t.uuid('classroom_id').references('id').inTable('classrooms');
    t.uuid('edited_by').references('id').inTable('users');
    t.index(['school_id', 'classroom_id', 'period_id']);
  });
  await knex.raw(backfillClassroom('report_card_comments'));
  await knex.raw('UPDATE report_card_comments SET edited_by = approved_by');

  await knex.schema.alterTable('report_cards', (t) => {
    t.uuid('classroom_id').references('id').inTable('classrooms');
    t.string('status', 20).notNullable().defaultTo('pending');
    t.index(['school_id', 'classroom_id', 'period_id']);
  });
  await knex.raw(backfillClassroom('report_cards'));
  await knex.raw(`
    UPDATE report_cards rc
    SET status = CASE
      WHEN EXISTS (
        SELECT 1 FROM delivery_logs dl
        WHERE dl.report_card_id = rc.id AND dl.status IN ('sent', 'delivered')
      ) THEN 'delivered'
      ELSE 'generated'
    END
    WHERE rc.pdf_url IS NOT NULL
  `);

  await knex.schema.alterTable('delivery_logs', (t) => {
    t.uuid('period_id').references('id').inTable('periods').onDelete('CASCADE');
  });
  // Solo el envío más reciente de cada boletín y canal recibe período: los
  // anteriores se conservan con NULL para no violar el índice único.
  await knex.raw(`
    UPDATE delivery_logs dl
    SET period_id = last.period_id, student_id = last.student_id
    FROM (
      SELECT DISTINCT ON (rc.id, d.channel) d.id, rc.period_id, rc.student_id
      FROM delivery_logs d
      JOIN report_cards rc ON rc.id = d.report_card_id
      ORDER BY rc.id, d.channel, d.created_at DESC, d.id
    ) last
    WHERE last.id = dl.id
  `);
  await knex.schema.alterTable('delivery_logs', (t) => {
    t.unique(['student_id', 'period_id', 'channel']);
  });
};

exports.down = async (knex) => {
  await knex.schema.alterTable('delivery_logs', (t) => {
    t.dropUnique(['student_id', 'period_id', 'channel']);
    t.dropColumn('period_id');
  });
  await knex.schema.alterTable('report_cards', (t) => {
    t.dropIndex(['school_id', 'classroom_id', 'period_id']);
    t.dropColumns('classroom_id', 'status');
  });
  await knex.schema.alterTable('report_card_comments', (t) => {
    t.dropIndex(['school_id', 'classroom_id', 'period_id']);
    t.dropColumns('classroom_id', 'edited_by');
  });
  await knex.schema.alterTable('student_period_summary', (t) => {
    t.dropColumn('academic_year_id');
  });
};
