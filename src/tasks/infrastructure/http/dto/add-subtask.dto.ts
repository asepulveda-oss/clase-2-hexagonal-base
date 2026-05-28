/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Infrastructure  →  http/dto/
 * 📄 ARCHIVO: add-subtask.dto.ts
 * 🎯 ROL: DTO de entrada para POST /tasks/:id/subtasks.
 *
 * 📘 QUÉ APLICA DE HEXAGONAL AQUÍ:
 *   - DTO mínimo: una subtarea solo necesita un título para nacer. El id se
 *     genera dentro del use case (uuidv4) y `completed` arranca en false.
 *   - La validación de FORMATO (string, longitud) se hace aquí; la de
 *     SEMÁNTICA (no solo espacios) la hace AddSubtaskUseCase con la misma
 *     regla TaskTitleRequired que usa Task.
 *
 * 💡 NOTA PEDAGÓGICA:
 *   - Se reutiliza el error TaskTitleRequired para subtasks. En la Clase 3
 *     este DTO podría desaparecer en favor de un Value Object Title que
 *     valide en el dominio y unifique ambos casos.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { IsString, MaxLength, MinLength } from 'class-validator';

export class AddSubtaskDto {
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  title!: string;
}
