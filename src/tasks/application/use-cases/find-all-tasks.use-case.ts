/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Application  →  use-cases/
 * 📄 ARCHIVO: find-all-tasks.use-case.ts
 * 🎯 ROL: Listar todas las Tasks.
 *
 * 📘 QUÉ APLICA DE HEXAGONAL:
 *   - Use case CRUD trivial: delega al PUERTO y devuelve entidades de dominio.
 *   - Aunque parezca "solo una línea", existe como clase aparte para mantener
 *     la convención "un caso de uso = una clase". Así el controller siempre
 *     sabe a quién invocar y los tests prueban una operación a la vez.
 *
 * 💡 POR QUÉ EL USE CASE NO DEVUELVE EL JSON FINAL:
 *   - Devuelve Task[] (entidades de dominio). El TaskPresenter del adaptador
 *     HTTP es quien decide el shape de la respuesta (cómo serializar Date,
 *     agregar isOverdue, etc.). El use case habla el idioma del dominio,
 *     no el del transporte.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { Inject, Injectable } from '@nestjs/common';

import { Task } from '../../domain/task.entity';
import { TaskRepositoryPort } from '../../domain/ports/task.repository.port';
import { TASK_REPOSITORY } from '../../tasks.tokens';

@Injectable()
export class FindAllTasksUseCase {
  constructor(
    @Inject(TASK_REPOSITORY)
    private readonly taskRepository: TaskRepositoryPort,
  ) {}

  async execute(): Promise<Task[]> {
    return this.taskRepository.findAll();
  }
}
