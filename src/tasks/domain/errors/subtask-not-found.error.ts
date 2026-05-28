/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Domain  →  errors/
 * 📄 ARCHIVO: subtask-not-found.error.ts
 * 🎯 ROL: Error de dominio "la Subtask buscada no existe dentro de la Task".
 *
 * 📘 QUÉ APLICA DE HEXAGONAL:
 *   - Lo lanzan los use cases CompleteSubtask y DeleteSubtask cuando
 *     recorren task.subtasks y no encuentran el subtaskId solicitado.
 *   - Se mapea a HTTP 404 en el DomainExceptionFilter.
 *   - Conserva el contexto: lleva taskId Y subtaskId para que el cliente
 *     entienda exactamente dónde no se encontró el recurso.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { DomainError } from './domain-error';

export class SubtaskNotFound extends DomainError {
  constructor(taskId: string, subtaskId: string) {
    super(
      `No existe la subtarea "${subtaskId}" dentro de la tarea "${taskId}".`,
    );
  }
}
