/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Application  →  use-cases/
 * 📄 ARCHIVO: add-subtask.use-case.ts
 * 🎯 ROL: Agregar una Subtask a una Task existente.
 *
 * 📘 QUÉ APLICA DE HEXAGONAL:
 *   - Carga la Task por el PUERTO → valida la regla → muta la colección →
 *     guarda. Nunca habla con la BD directamente.
 *   - 🩹 SÍNTOMA CLÁSICO DEL DOMINIO ANÉMICO: se hace task.subtasks.push(...)
 *     desde fuera de la entidad. La consistencia del agregado (Task como raíz
 *     de Subtask) está garantizada SOLO porque este use case se comporta
 *     bien. La entidad no la protege por sí misma.
 *
 * ➡️ EN LA CLASE 3:
 *   - Esto pasará a ser task.addSubtask(title). La entidad Task encapsulará
 *     la colección, validará el título mediante el Value Object Title y
 *     emitirá un Domain Event SubtaskAdded.
 *
 * 💡 POR QUÉ DEVUELVE TASK Y NO SUBTASK:
 *   - El cliente (controller) normalmente quiere el estado COMPLETO de la
 *     Task después del cambio (incluye la nueva subtask y `updatedAt`). Eso
 *     resulta más útil para refrescar pantallas que devolver solo la subtask.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { Inject, Injectable } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';

import { Task } from '../../domain/task.entity';
import { Subtask } from '../../domain/subtask.entity';
import { TaskRepositoryPort } from '../../domain/ports/task.repository.port';
import { TASK_REPOSITORY } from '../../tasks.tokens';
import { TaskNotFound, TaskTitleRequired } from '../../domain/errors';

export interface AddSubtaskInput {
  title: string;
}

@Injectable()
export class AddSubtaskUseCase {
  constructor(
    @Inject(TASK_REPOSITORY)
    private readonly taskRepository: TaskRepositoryPort,
  ) {}

  async execute(taskId: string, input: AddSubtaskInput): Promise<Task> {
    const task = await this.taskRepository.findById(taskId);
    if (!task) {
      throw new TaskNotFound(taskId);
    }

    // 🩹 Regla de negocio en el use case (Clase 2): el título de la subtarea
    //    tampoco puede estar vacío. Se reutiliza TaskTitleRequired porque es
    //    conceptualmente el mismo error: "no hay título".
    const title = (input.title ?? '').trim();
    if (title.length === 0) {
      throw new TaskTitleRequired();
    }

    const subtask = new Subtask({
      id: uuidv4(),
      title,
      completed: false, // nace incompleta (regla implícita del flujo)
    });

    // 🩹 DOLOR (anémico): se muta la colección desde fuera de la entidad.
    //    En la Clase 3 esto será task.addSubtask(title).
    task.subtasks.push(subtask);
    task.updatedAt = new Date();

    return this.taskRepository.save(task);
  }
}
