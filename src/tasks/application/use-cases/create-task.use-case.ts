/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Application  →  use-cases/  (orquesta el dominio)
 * 📄 ARCHIVO: create-task.use-case.ts
 * 🎯 ROL: Caso de uso "Crear una Task". Una operación de negocio = una clase.
 *
 * 📘 QUÉ APLICA DE HEXAGONAL AQUÍ:
 *   - El use case es la pieza que UNE el adaptador primario (HTTP) con el
 *     dominio y con el adaptador secundario (repositorio). Siempre lo hace a
 *     través de PUERTOS, nunca de implementaciones concretas.
 *   - Dependencias permitidas:
 *       ✅ Task, TaskPriority (dominio)
 *       ✅ TaskRepositoryPort (puerto, no implementación)
 *       ✅ DomainErrors (dominio)
 *   - Dependencias PROHIBIDAS:
 *       ❌ TypeOrmRepository o cualquier cosa de `typeorm`.
 *       ❌ HTTP, Express, Request/Response.
 *       ❌ DTOs (los DTOs viven en el adaptador HTTP; al use case llega un
 *          objeto plano CreateTaskInput que ya no sabe nada de HTTP).
 *
 * 📘 REGLAS DE NEGOCIO QUE EJECUTA:
 *   (🩹 en la Clase 2 viven aquí por dominio anémico; en la Clase 3 migrarán
 *    a una factory Task.create() dentro de la entidad)
 *
 *   1) Título obligatorio (trim + length > 0) → TaskTitleRequired.
 *   2) dueDate no puede ser pasada → DueDateInPast.
 *
 * 🔌 INYECCIÓN POR PUERTO:
 *   - @Inject(TASK_REPOSITORY) resuelve el Symbol al adaptador concreto
 *     declarado en tasks.module.ts (TypeOrm o InMemory). Es aquí donde se
 *     materializa la inversión de dependencias en tiempo de ejecución.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { Inject, Injectable } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';

import { Task, TaskPriority } from '../../domain/task.entity';
import { TaskRepositoryPort } from '../../domain/ports/task.repository.port';
import { TASK_REPOSITORY } from '../../tasks.tokens';
import { DueDateInPast, TaskTitleRequired } from '../../domain/errors';

// DTO de entrada del CASO DE USO (no del HTTP). Es la API que el use case
// expone al mundo: si mañana se invoca desde un CLI o desde un test, se le
// pasa exactamente este shape. Los nombres y tipos vienen del dominio.
export interface CreateTaskInput {
  title: string;
  description?: string;
  priority?: TaskPriority;
  dueDate?: Date;
}

@Injectable()
export class CreateTaskUseCase {
  constructor(
    // Se recibe el PUERTO, no el adaptador. Si en el módulo cambia el
    // useClass, este código sigue funcionando sin modificación.
    @Inject(TASK_REPOSITORY)
    private readonly taskRepository: TaskRepositoryPort,
  ) {}

  async execute(input: CreateTaskInput): Promise<Task> {
    const now = new Date();

    // Regla 1: título obligatorio. Se hace trim para evitar que "   " sea
    // considerado un título válido.
    const title = (input.title ?? '').trim();
    if (title.length === 0) {
      throw new TaskTitleRequired();
    }

    // Regla 2: dueDate no puede estar en el pasado.
    if (input.dueDate && input.dueDate.getTime() < now.getTime()) {
      throw new DueDateInPast(input.dueDate);
    }

    // Construcción de la entidad de DOMINIO. En la Clase 2 se usa `new Task`
    // directamente (constructor "tonto"); en la Clase 3 será
    // Task.create(...) con validaciones encapsuladas en la entidad.
    const task = new Task({
      id: uuidv4(),
      title,
      description: input.description ?? null,
      status: 'pending', // toda Task nueva nace en 'pending' por regla de negocio
      priority: input.priority ?? 'medium', // valor por defecto razonable
      dueDate: input.dueDate ?? null,
      subtasks: [],
      createdAt: now,
      updatedAt: now,
    });

    // Persistir a través del PUERTO. El adaptador concreto decide cómo
    // hacerlo (SQL, memoria, etc.).
    return this.taskRepository.save(task);
  }
}
