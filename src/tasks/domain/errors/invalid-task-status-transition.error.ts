/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Domain  →  errors/
 * 📄 ARCHIVO: invalid-task-status-transition.error.ts
 * 🎯 ROL: Error que indica que se intentó pasar de un status a otro NO
 *         permitido por la máquina de estados de Task.
 *
 * 📘 REGLA DE NEGOCIO QUE PROTEGE:
 *   - pending      → {in_progress, completed, cancelled}  ✅
 *   - in_progress  → {completed, cancelled}               ✅
 *   - completed    → cualquier cosa                       ❌ estado terminal
 *   - cancelled    → cualquier cosa                       ❌ estado terminal
 *
 * 📘 QUÉ APLICA DE HEXAGONAL:
 *   - 🩹 En la Clase 2 (dominio anémico) la VALIDACIÓN de la transición vive
 *     en los use cases CompleteTask y CancelTask. La entidad solo guarda el
 *     valor del status, sin protegerlo.
 *   - El error en sí, sin embargo, SÍ vive en el dominio: es parte del
 *     vocabulario del negocio y debe poder lanzarse desde cualquier capa.
 *   - Se mapea a HTTP 409 Conflict: el recurso existe pero su estado actual
 *     no permite la operación solicitada.
 *
 * ➡️ EN LA CLASE 3 esta regla migrará al método task.complete() /
 *    task.cancel() del agregado rico, y los use cases solo invocarán
 *    esos métodos sin conocer la tabla de transiciones.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { DomainError } from './domain-error';
import { TaskStatus } from '../task.entity';

export class InvalidTaskStatusTransition extends DomainError {
  constructor(from: TaskStatus, to: TaskStatus) {
    super(`Transición de estado inválida: "${from}" → "${to}".`);
  }
}
