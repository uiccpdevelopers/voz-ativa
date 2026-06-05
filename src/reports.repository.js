import { query } from './db.js';

function toReport(row) {
  return {
    id: row.id,
    studentName: row.student_name,
    studentGrade: row.student_grade,
    studentAge: row.student_age,
    classGroup: row.class_group,
    category: row.category,
    title: row.title,
    description: row.description,
    location: row.location,
    occurredAt: row.occurred_at,
    status: row.status,
    priority: row.priority,
    metadata: row.metadata,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

export async function createReport(report) {
  const result = await query(
    `
      INSERT INTO occurrence_reports (
        student_name,
        student_grade,
        student_age,
        class_group,
        category,
        title,
        description,
        location,
        occurred_at,
        priority,
        metadata
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      RETURNING *
    `,
    [
      report.studentName,
      report.studentGrade,
      report.studentAge ?? null,
      report.classGroup ?? null,
      report.category,
      report.title,
      report.description,
      report.location ?? null,
      report.occurredAt ?? null,
      report.priority,
      JSON.stringify(report.metadata ?? {})
    ]
  );

  return toReport(result.rows[0]);
}

export async function listReports({ limit = 50, offset = 0, status, studentGrade, classGroup } = {}) {
  const conditions = [];
  const params = [];

  if (status) {
    params.push(status);
    conditions.push(`status = $${params.length}`);
  }

  if (studentGrade) {
    params.push(studentGrade);
    conditions.push(`student_grade = $${params.length}`);
  }

  if (classGroup) {
    params.push(classGroup);
    conditions.push(`class_group = $${params.length}`);
  }

  const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  params.push(Math.min(Number(limit) || 50, 100));
  const limitParam = `$${params.length}`;
  params.push(Math.max(Number(offset) || 0, 0));
  const offsetParam = `$${params.length}`;

  const result = await query(
    `
      SELECT *
      FROM occurrence_reports
      ${whereClause}
      ORDER BY created_at DESC
      LIMIT ${limitParam}
      OFFSET ${offsetParam}
    `,
    params
  );

  return result.rows.map(toReport);
}

export async function getReportById(id) {
  const result = await query('SELECT * FROM occurrence_reports WHERE id = $1', [id]);
  return result.rowCount ? toReport(result.rows[0]) : null;
}

export async function updateReportStatus(id, { status, note }) {
  const current = await getReportById(id);

  if (!current) {
    return null;
  }

  const result = await query(
    'UPDATE occurrence_reports SET status = $1 WHERE id = $2 RETURNING *',
    [status, id]
  );

  await query(
    `
      INSERT INTO report_status_history (report_id, previous_status, new_status, note)
      VALUES ($1, $2, $3, $4)
    `,
    [id, current.status, status, note ?? null]
  );

  return toReport(result.rows[0]);
}

export async function getReportStats() {
  const [total, byStatus, byGrade, byAge, byClassGroup, byHour] = await Promise.all([
    query('SELECT COUNT(*)::int AS total FROM occurrence_reports'),
    query('SELECT status, COUNT(*)::int AS total FROM occurrence_reports GROUP BY status ORDER BY total DESC'),
    query('SELECT student_grade AS grade, COUNT(*)::int AS total FROM occurrence_reports GROUP BY student_grade ORDER BY total DESC'),
    query('SELECT student_age AS age, COUNT(*)::int AS total FROM occurrence_reports WHERE student_age IS NOT NULL GROUP BY student_age ORDER BY total DESC'),
    query('SELECT class_group, COUNT(*)::int AS total FROM occurrence_reports WHERE class_group IS NOT NULL GROUP BY class_group ORDER BY total DESC'),
    query(`
      SELECT EXTRACT(HOUR FROM created_at)::int AS hour, COUNT(*)::int AS total
      FROM occurrence_reports
      GROUP BY hour
      ORDER BY total DESC, hour ASC
    `)
  ]);

  return {
    total: total.rows[0].total,
    byStatus: byStatus.rows,
    byGrade: byGrade.rows,
    byAge: byAge.rows,
    byClassGroup: byClassGroup.rows,
    byHour: byHour.rows,
    mostFrequentReportHour: byHour.rows[0] ?? null
  };
}
