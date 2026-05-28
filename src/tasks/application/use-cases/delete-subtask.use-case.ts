/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Application  →  use-cases/
 * 📄 ARCHIVO: delete-subtask.use-case.ts
 * 🎯 ROL: Eliminar una Subtask de una Task existente.
 *
 * 📘 QUÉ APLICA DE HEXAGONAL:
 *   - Carga la Task agregada por el PUERTO, verifica que la subtask exista
 *     (SubtaskNotFound → HTTP 404) y reemplaza la colección por una nueva
 *     filtrando la subtask eliminada.
 *   - Devuelve la Task completa porque ese es el shape esperado por el
 *     adaptador HTTP para refrescar el estado del cliente.
 *
 * 🩹 OBSERVACIONES PEDAGÓGICAS:
 *   - Igual que en AddSubtask y CompleteSubtask, la colección se modifica
 *     desde fuera de la entidad. Eso evidencia la falta de un agregado rico.
 *   - En la Clase 3 esto será task.removeSubtask(subtaskId), encapsulando
 *     incluso la decisión de mantener la inmutabilidad o no de la colección.
 *
 * 💡 RELACIÓN CON LA INVARIANTE ESTRELLA:
 *   - Borrar una subtarea pendiente puede DESBLOQUEAR a CompleteTaskUseCase
 *     (si era la última que quedaba pendiente). Es una vía válida para
 *     reducir el conjunto de subtareas y poder completar la Task.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { Inject, Injectable } from '@nestjs/common';

import { Task } from '../../domain/task.entity';
import { TaskRepositoryPort } from '../../domain/ports/task.repository.port';
import { TASK_REPOSITORY } from '../../tasks.tokens';
import { SubtaskNotFound, TaskNotFound } from '../../domain/errors';

@Injectable()
export class DeleteSubtaskUseCase {
  constructor(
    @Inject(TASK_REPOSITORY)
    private readonly taskRepository: TaskRepositoryPort,
  ) {}

  async execute(taskId: string, subtaskId: string): Promise<Task> {
    const task = await this.taskRepository.findById(taskId);
    if (!task) {
      throw new TaskNotFound(taskId);
    }

    // Se verifica la existencia ANTES de filtrar para poder devolver un
    // error semántico (no se hace un "filter silencioso" que no avise).
    const exists = task.subtasks.some((s) => s.id === subtaskId);
    if (!exists) {
      throw new SubtaskNotFound(taskId, subtaskId);
    }

    // 🩹 Mutación anémica: reemplazo de la colección desde fuera.
    task.subtasks = task.subtasks.filter((s) => s.id !== subtaskId);
    task.updatedAt = new Date();

    return this.taskRepository.save(task);
  }
}
