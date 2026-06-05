import { z } from 'zod';

export const createReportSchema = z.object({
  studentName: z.string().trim().min(2, 'Informe o nome do aluno.'),
  studentGrade: z.string().trim().min(1, 'Informe a série do aluno.'),
  studentAge: z.coerce.number().int().min(4).max(25).optional().nullable(),
  classGroup: z.string().trim().optional().nullable(),
  category: z.string().trim().min(2).default('geral'),
  title: z.string().trim().min(3, 'Informe um título com pelo menos 3 caracteres.'),
  description: z.string().trim().min(10, 'Descreva a ocorrência com pelo menos 10 caracteres.'),
  location: z.string().trim().optional().nullable(),
  occurredAt: z.coerce.date().optional().nullable(),
  priority: z.enum(['baixa', 'media', 'alta', 'urgente']).default('media'),
  metadata: z.record(z.unknown()).optional().default({})
});

export const updateStatusSchema = z.object({
  status: z.enum(['novo', 'em_analise', 'resolvido', 'arquivado']),
  note: z.string().trim().optional().nullable()
});

export function validateRequest(schema, value) {
  const parsed = schema.safeParse(value);

  if (!parsed.success) {
    const details = parsed.error.issues.map((issue) => ({
      path: issue.path.join('.'),
      message: issue.message
    }));

    const error = new Error('Dados inválidos.');
    error.statusCode = 400;
    error.details = details;
    throw error;
  }

  return parsed.data;
}
