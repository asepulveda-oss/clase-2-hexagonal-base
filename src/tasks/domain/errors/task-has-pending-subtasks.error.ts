/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Domain  →  errors/
 * 📄 ARCHIVO: task-has-pending-subtasks.error.ts
 * 🎯 ROL: ⭐ INVARIANTE ESTRELLA del taller.
 *         No se puede completar una Task si tiene subtareas con
 *         completed: false.
 *
 * 📘 POR QUÉ ES "LA ESTRELLA":
 *   - Es la regla más rica de este dominio: combina el estado de la Task
 *     con el de su colección hija (Subtask[]).
 *   - En la Clase 1 esta regla vivía mezclada con la consulta a la base de
 *     datos y con la respuesta HTTP, dentro del service. Aquí es un error
 *     EXPLÍCITO del lenguaje del dominio, fácil de localizar y de probar.
 *   - Es la regla que mejor demuestra el valor del PUERTO + adaptador
 *     in-memory: se prueba sin base de datos, sin Nest y sin mocks de
 *     TypeORM (ver test/complete-task.use-case.spec.ts).
 *
 * 📘 QUÉ APLICA DE HEXAGONAL:
 *   - El use case CompleteTask filtra task.subtasks por !s.completed y, si
 *     queda al menos una pendiente, lanza este error. El filter lo traduce
 *     a HTTP 409 Conflict.
 *
 * ➡️ EN LA CLASE 3 esta verificación pasará a ser parte de task.complete().
 *    Los use cases dejarán de conocerla; solo invocarán al método del
 *    agregado.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { DomainError } from './domain-error';

export class TaskHasPendingSubtasks extends DomainError {
  constructor(taskId: string, pendingCount: number) {
    super(
      `No se puede completar la tarea "${taskId}": tiene ${pendingCount} ` +
        `subtarea(s) pendiente(s).`,
    );
  }
}
