/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Infrastructure  →  http/
 * 📄 ARCHIVO: task.presenter.ts
 * 🎯 ROL: Traductor de SALIDA: convierte una entidad de DOMINIO (Task) en
 *         la respuesta JSON que verá el cliente HTTP.
 *
 * 📘 QUÉ APLICA DE HEXAGONAL AQUÍ:
 *   - El controller NO decide cómo se ve el JSON: delega esa responsabilidad
 *     al presenter. Eso separa "qué pasó en el dominio" de "cómo se cuenta
 *     hacia afuera".
 *   - Aísla al cliente HTTP de los detalles internos del dominio:
 *       • Convierte Date → string ISO (los clientes JSON no entienden Date).
 *       • Calcula isOverdue invocando al método del dominio (única fuente de
 *         verdad).
 *       • Aplana la colección de subtasks al shape que la API documenta.
 *   - Si mañana se quisiera exponer otro shape (por ejemplo, para una versión
 *     v2 de la API), se crea otro presenter sin tocar dominio ni use cases.
 *
 * ⚠️ LO QUE NUNCA DEBE HACER:
 *   - Aplicar reglas de negocio. Si la respuesta requiere lógica, esa lógica
 *     debe vivir en el dominio o en un use case, y el presenter solo la lee.
 *   - Hablar con repositorios u otras infraestructuras.
 *
 * 💡 OBSERVACIÓN PEDAGÓGICA:
 *   - Fíjate que isOverdue se obtiene llamando a task.isOverdue(). En la
 *     Clase 1 esto se calculaba en varios lugares (controller, helper, etc.)
 *     y era propenso a desincronizarse. Aquí hay un único punto: la entidad.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { Task } from '../../domain/task.entity';

// Contrato del JSON que ve el cliente. Es propiedad del adaptador HTTP, no
// del dominio. Si cambia, solo se rompe el contrato con el cliente HTTP.
export interface TaskResponse {
  id: string;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  dueDate: string | null;
  isOverdue: boolean;
  subtasks: Array<{ id: string; title: string; completed: boolean }>;
  createdAt: string;
  updatedAt: string;
}

export class TaskPresenter {
  static toResponse(task: Task): TaskResponse {
    return {
      id: task.id,
      title: task.title,
      description: task.description,
      status: task.status,
      priority: task.priority,
      // Date → string ISO 8601, formato estándar y agnóstico de zona horaria.
      dueDate: task.dueDate ? task.dueDate.toISOString() : null,
      // Se delega en el dominio: una sola fuente de verdad para "vencida".
      isOverdue: task.isOverdue(),
      subtasks: task.subtasks.map((s) => ({
        id: s.id,
        title: s.title,
        completed: s.completed,
      })),
      createdAt: task.createdAt.toISOString(),
      updatedAt: task.updatedAt.toISOString(),
    };
  }

  static toResponseList(tasks: Task[]): TaskResponse[] {
    return tasks.map((t) => TaskPresenter.toResponse(t));
  }
}
