/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Application  →  use-cases/
 * 📄 ARCHIVO: delete-task.use-case.ts
 * 🎯 ROL: Borrar una Task por id.
 *
 * 📘 QUÉ APLICA DE HEXAGONAL:
 *   - Patrón "verificar existencia primero, luego operar".
 *   - El use case chequea existencia para poder devolver TaskNotFound (404)
 *     de forma consistente con el resto de la API, incluso si el adaptador
 *     subyacente borraría "silenciosamente" un id inexistente.
 *   - El borrado en cascada de las subtareas en BD lo garantiza el adaptador
 *     TypeORM con onDelete: 'CASCADE'. El use case no se entera de eso: solo
 *     usa el puerto.
 *
 * 💡 ALTERNATIVA QUE NO SE TOMÓ:
 *   - Se podría llamar directamente a repository.delete(id) y dejar que el
 *     adaptador indique "affected: 0" cuando no existe. Se evita esta opción
 *     para mantener UNA sola forma de comunicar "no existe" → TaskNotFound.
 *     La coherencia gana sobre la microoptimización.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { Inject, Injectable } from '@nestjs/common';

import { TaskRepositoryPort } from '../../domain/ports/task.repository.port';
import { TASK_REPOSITORY } from '../../tasks.tokens';
import { TaskNotFound } from '../../domain/errors';

@Injectable()
export class DeleteTaskUseCase {
  constructor(
    @Inject(TASK_REPOSITORY)
    private readonly taskRepository: TaskRepositoryPort,
  ) {}

  async execute(id: string): Promise<void> {
    const task = await this.taskRepository.findById(id);
    if (!task) {
      throw new TaskNotFound(id);
    }
    await this.taskRepository.delete(id);
  }
}
