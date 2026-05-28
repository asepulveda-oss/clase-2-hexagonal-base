/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Application  →  use-cases/
 * 📄 ARCHIVO: update-task.use-case.ts
 * 🎯 ROL: Actualizar los campos editables de una Task: title, description,
 *         priority y dueDate. NO modifica `status` (eso solo lo pueden hacer
 *         CompleteTask y CancelTask, para no saltarse las transiciones).
 *
 * 📘 QUÉ APLICA DE HEXAGONAL:
 *   - Patrón "load → mutate → save" sobre el PUERTO.
 *   - Centraliza las reglas de negocio aplicables a la edición:
 *       • title.trim().length > 0 → TaskTitleRequired.
 *       • dueDate >= now           → DueDateInPast.
 *   - 🩹 La mutación se realiza asignando campos públicos
 *     (task.title = ...). Eso es PRECISAMENTE el síntoma del dominio
 *     anémico: el use case "manipula" la entidad por fuera. En la Clase 3
 *     será task.rename(...), task.reschedule(...), etc.
 *
 * 💡 POR QUÉ NO SE PERMITE ACTUALIZAR `status` AQUÍ:
 *   - Si se permitiera, sería posible saltarse la validación de transiciones
 *     y la invariante estrella. Por eso el DTO HTTP tampoco incluye `status`
 *     y los cambios de estado se hacen mediante use cases dedicados
 *     (CompleteTask, CancelTask).
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { Inject, Injectable } from '@nestjs/common';

import { Task, TaskPriority } from '../../domain/task.entity';
import { TaskRepositoryPort } from '../../domain/ports/task.repository.port';
import { TASK_REPOSITORY } from '../../tasks.tokens';
import { DueDateInPast, TaskNotFound, TaskTitleRequired } from '../../domain/errors';

// API del use case: todos los campos son opcionales (semántica de PATCH).
export interface UpdateTaskInput {
  title?: string;
  description?: string;
  priority?: TaskPriority;
  dueDate?: Date;
}

@Injectable()
export class UpdateTaskUseCase {
  constructor(
    @Inject(TASK_REPOSITORY)
    private readonly taskRepository: TaskRepositoryPort,
  ) {}

  async execute(id: string, input: UpdateTaskInput): Promise<Task> {
    // 1) Cargar la entidad por el PUERTO.
    const task = await this.taskRepository.findById(id);
    if (!task) {
      throw new TaskNotFound(id);
    }

    // 2) Aplicar mutaciones campo por campo, validando la regla asociada.

    if (input.title !== undefined) {
      const title = input.title.trim();
      if (title.length === 0) {
        throw new TaskTitleRequired();
      }
      task.title = title; // 🩹 mutación directa: dominio anémico.
    }

    if (input.description !== undefined) {
      task.description = input.description;
    }

    if (input.priority !== undefined) {
      task.priority = input.priority;
    }

    if (input.dueDate !== undefined) {
      if (input.dueDate.getTime() < Date.now()) {
        throw new DueDateInPast(input.dueDate);
      }
      task.dueDate = input.dueDate;
    }

    // 3) Refrescar timestamp y persistir. El puerto lo guarda donde toque.
    task.updatedAt = new Date();

    return this.taskRepository.save(task);
  }
}
