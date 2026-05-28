/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Application  →  use-cases/
 * 📄 ARCHIVO: complete-task.use-case.ts
 * 🎯 ROL: ⭐ El use case ESTRELLA del taller. Cambia una Task al estado
 *         'completed' protegiendo dos reglas de negocio críticas.
 *
 * 📘 REGLAS QUE EJECUTA:
 *   (🩹 en la Clase 2 viven aquí; en la Clase 3 vivirán en task.complete()
 *    del agregado rico)
 *
 *   1) TRANSICIÓN DE ESTADO:
 *      - 'completed' y 'cancelled' son estados TERMINALES.
 *      - Si la task ya está en uno de ellos → InvalidTaskStatusTransition.
 *      - Se mapea a HTTP 409 Conflict.
 *
 *   2) ⭐ INVARIANTE ESTRELLA:
 *      - No se puede completar una Task con subtareas pendientes
 *        (completed: false).
 *      - Si las hay → TaskHasPendingSubtasks(taskId, n).
 *      - Se mapea a HTTP 409 Conflict.
 *
 * 📘 POR QUÉ ESTE USE CASE ES "EL MOMENTO MÁGICO":
 *   - Observa test/complete-task.use-case.spec.ts: prueba estas dos reglas
 *     instanciando new InMemoryTaskRepository() y new CompleteTaskUseCase(repo)
 *     SIN Nest, SIN SQLite y SIN mocks.
 *   - En la Clase 1 la misma prueba requería montar un TestingModule de Nest,
 *     mockear Repository<Task> de TypeORM y cerca de 30 líneas de setup.
 *   - El PUERTO (TaskRepositoryPort) es lo que habilita ese cambio de
 *     adaptador "gratis".
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { Inject, Injectable } from '@nestjs/common';

import { Task } from '../../domain/task.entity';
import { TaskRepositoryPort } from '../../domain/ports/task.repository.port';
import { TASK_REPOSITORY } from '../../tasks.tokens';
import {
  InvalidTaskStatusTransition,
  TaskHasPendingSubtasks,
  TaskNotFound,
} from '../../domain/errors';

@Injectable()
export class CompleteTaskUseCase {
  constructor(
    @Inject(TASK_REPOSITORY)
    private readonly taskRepository: TaskRepositoryPort,
  ) {}

  async execute(id: string): Promise<Task> {
    // 1) Cargar la entidad por el puerto.
    const task = await this.taskRepository.findById(id);
    if (!task) {
      throw new TaskNotFound(id);
    }

    // 2) REGLA DE TRANSICIÓN (estados terminales no se reabren).
    if (task.status === 'completed' || task.status === 'cancelled') {
      throw new InvalidTaskStatusTransition(task.status, 'completed');
    }

    // 3) ⭐ INVARIANTE ESTRELLA: chequeo de subtareas pendientes.
    //    En el dominio rico de la Clase 3 esto vivirá DENTRO de la entidad
    //    Task, no en este use case.
    const pending = task.subtasks.filter((s) => !s.completed);
    if (pending.length > 0) {
      throw new TaskHasPendingSubtasks(task.id, pending.length);
    }

    // 4) Mutación + timestamp + persistencia a través del puerto.
    task.status = 'completed';
    task.updatedAt = new Date();

    return this.taskRepository.save(task);
  }
}
