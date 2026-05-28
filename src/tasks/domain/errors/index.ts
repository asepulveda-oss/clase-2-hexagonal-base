/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Domain (Errors)
 * 📄 ARCHIVO: index.ts (barrel)
 * 🎯 RESPONSABILIDAD: Reexportar todos los errores de dominio desde un único
 *    punto, para imports limpios:
 *      import { TaskNotFound, DomainError } from '../../domain/errors';
 *
 * 💡 POR QUÉ: ergonomía. NO añade lógica. El ExceptionFilter importa
 *    DomainError + las clases concretas desde aquí para hacer el mapeo
 *    dominio → HTTP en un solo lugar.
 * ═══════════════════════════════════════════════════════════════════════════
 */

export { DomainError } from './domain-error';
export { TaskNotFound } from './task-not-found.error';
export { SubtaskNotFound } from './subtask-not-found.error';
export { InvalidTaskStatusTransition } from './invalid-task-status-transition.error';
export { TaskHasPendingSubtasks } from './task-has-pending-subtasks.error';
export { TaskTitleRequired } from './task-title-required.error';
export { DueDateInPast } from './due-date-in-past.error';
