/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Application  →  use-cases/
 * 📄 ARCHIVO: complete-subtask.use-case.ts
 * 🎯 ROL: Marcar una Subtask como completada.
 *
 * 📘 QUÉ APLICA DE HEXAGONAL:
 *   - Carga la Task (raíz lógica del agregado) por el PUERTO, busca la
 *     Subtask dentro de su colección y la muta.
 *   - Devuelve la Task entera porque es la unidad consistente que el
 *     adaptador persiste (TypeORM guarda Task + subtasks con cascade: true).
 *   - 🩹 Mutación directa subtask.completed = true por dominio anémico.
 *     En la Clase 3 será task.completeSubtask(subtaskId).
 *
 * 💡 RELACIÓN CON LA INVARIANTE ESTRELLA:
 *   - Este use case es el que HABILITA poder completar la Task madre
 *     posteriormente: cuando todas sus subtasks quedan completed: true, ya
 *     nada bloquea a CompleteTaskUseCase.
 *   - Es el "puente" entre la regla individual (una subtarea) y la regla
 *     del agregado (la task entera).
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { Inject, Injectable } from '@nestjs/common';

import { Task } from '../../domain/task.entity';
import { TaskRepositoryPort } from '../../domain/ports/task.repository.port';
import { TASK_REPOSITORY } from '../../tasks.tokens';
import { SubtaskNotFound, TaskNotFound } from '../../domain/errors';

@Injectable()
export class CompleteSubtaskUseCase {
  constructor(
    @Inject(TASK_REPOSITORY)
    private readonly taskRepository: TaskRepositoryPort,
  ) {}

  async execute(taskId: string, subtaskId: string): Promise<Task> {
    // 1) Cargar la Task agregada.
    const task = await this.taskRepository.findById(taskId);
    if (!task) {
      throw new TaskNotFound(taskId);
    }

    // 2) Buscar la subtask por id dentro del agregado.
    const subtask = task.subtasks.find((s) => s.id === subtaskId);
    if (!subtask) {
      // Se llevan ambos ids para que el cliente sepa exactamente qué
      // recurso no se encontró.
      throw new SubtaskNotFound(taskId, subtaskId);
    }

    // 3) 🩹 Mutación anémica directa.
    subtask.completed = true;
    task.updatedAt = new Date();

    // 4) Guardar la Task completa a través del PUERTO.
    return this.taskRepository.save(task);
  }
}
