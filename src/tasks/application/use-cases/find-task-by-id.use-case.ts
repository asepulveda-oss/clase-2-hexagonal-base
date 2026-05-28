/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Application  →  use-cases/
 * 📄 ARCHIVO: find-task-by-id.use-case.ts
 * 🎯 ROL: Recuperar una Task por id, o fallar con un error de dominio.
 *
 * 📘 QUÉ APLICA DE HEXAGONAL:
 *   - Traduce el contrato del PUERTO (que devuelve `Task | null`) al
 *     contrato semántico del CASO DE USO (devuelve `Task` o lanza
 *     `TaskNotFound`).
 *   - Esa traducción es lo que permite al controller no escribir nunca un
 *     `if (!task) throw new NotFoundException()`. El controller ni siquiera
 *     conoce el código HTTP; eso lo hace el DomainExceptionFilter.
 *
 * 💡 PATRÓN REUTILIZADO EN VARIOS USE CASES:
 *   Casi todos los use cases que necesitan una Task existente comienzan con
 *   `findById + throw TaskNotFound`. Podría extraerse a un helper, pero por
 *   claridad pedagógica se mantiene explícito en cada uno.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { Inject, Injectable } from '@nestjs/common';

import { Task } from '../../domain/task.entity';
import { TaskRepositoryPort } from '../../domain/ports/task.repository.port';
import { TASK_REPOSITORY } from '../../tasks.tokens';
import { TaskNotFound } from '../../domain/errors';

@Injectable()
export class FindTaskByIdUseCase {
  constructor(
    @Inject(TASK_REPOSITORY)
    private readonly taskRepository: TaskRepositoryPort,
  ) {}

  async execute(id: string): Promise<Task> {
    const task = await this.taskRepository.findById(id);
    if (!task) {
      // Se lanza un DomainError, NO una HttpException: el use case
      // desconoce el protocolo HTTP por completo.
      throw new TaskNotFound(id);
    }
    return task;
  }
}
