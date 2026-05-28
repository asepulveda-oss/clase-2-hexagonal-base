/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Application  →  use-cases/
 * 📄 ARCHIVO: cancel-task.use-case.ts
 * 🎯 ROL: Cambiar una Task al estado 'cancelled'. Mucho más simple que
 *         Complete: no tiene invariante estrella, solo la regla de
 *         transición.
 *
 * 📘 REGLAS:
 *   - 'completed' y 'cancelled' son estados terminales: no se pueden
 *     cancelar tareas que ya están en ellos. Si se intenta, se lanza
 *     InvalidTaskStatusTransition (HTTP 409).
 *   - A diferencia de CompleteTask, NO importa si quedan subtareas
 *     pendientes: cancelar es una salida válida en cualquier estado no
 *     terminal.
 *
 * 📘 QUÉ APLICA DE HEXAGONAL:
 *   - El use case orquesta: load → validar regla → mutar → save (todo a
 *     través del PUERTO, sin tocar la BD directamente).
 *   - 🩹 La regla de transición la chequea el use case porque la entidad es
 *     anémica. En la Clase 3 será task.cancel().
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { Inject, Injectable } from '@nestjs/common';

import { Task } from '../../domain/task.entity';
import { TaskRepositoryPort } from '../../domain/ports/task.repository.port';
import { TASK_REPOSITORY } from '../../tasks.tokens';
import { InvalidTaskStatusTransition, TaskNotFound } from '../../domain/errors';

@Injectable()
export class CancelTaskUseCase {
  constructor(
    @Inject(TASK_REPOSITORY)
    private readonly taskRepository: TaskRepositoryPort,
  ) {}

  async execute(id: string): Promise<Task> {
    const task = await this.taskRepository.findById(id);
    if (!task) {
      throw new TaskNotFound(id);
    }

    // REGLA DE TRANSICIÓN (en el use case porque el dominio es anémico).
    if (task.status === 'completed' || task.status === 'cancelled') {
      throw new InvalidTaskStatusTransition(task.status, 'cancelled');
    }

    task.status = 'cancelled';
    task.updatedAt = new Date();

    return this.taskRepository.save(task);
  }
}
