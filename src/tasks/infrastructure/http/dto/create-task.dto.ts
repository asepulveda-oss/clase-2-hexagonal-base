/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Infrastructure  →  http/dto/
 * 📄 ARCHIVO: create-task.dto.ts
 * 🎯 ROL: DTO (Data Transfer Object) de entrada para POST /tasks.
 *         Define y VALIDA el body que llega por HTTP.
 *
 * 📘 QUÉ APLICA DE HEXAGONAL AQUÍ:
 *   - El DTO vive en el ADAPTADOR HTTP, NUNCA en el dominio. Es la primera
 *     línea de defensa en el borde: si la request no cumple este shape, ni
 *     siquiera llega al use case.
 *   - La validación la ejecuta el ValidationPipe global (configurado en
 *     main.ts) usando los decoradores de class-validator que están aquí.
 *   - El controller transforma este DTO en la entrada del use case
 *     (CreateTaskInput), convirtiendo strings a tipos de dominio (Date).
 *
 * 💡 RELACIÓN CON LAS REGLAS DE DOMINIO:
 *   - El DTO chequea FORMATO: "title es string entre 1 y 200 chars",
 *     "dueDate es un string con formato fecha".
 *   - El DOMINIO chequea SEMÁNTICA: "title no puede ser solo espacios",
 *     "dueDate no puede estar en el pasado".
 *   - Ambos chequeos son útiles y NO son duplicación: validan cosas
 *     distintas. El DTO protege el borde; el dominio protege el negocio.
 *
 * ⚠️ POR QUÉ NO EXISTE `status` AQUÍ:
 *   - El status de una Task nueva siempre es 'pending' por regla de negocio.
 *     No tiene sentido permitir al cliente elegirlo en la creación.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import {
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { TaskPriority } from '../../../domain/task.entity';

export class CreateTaskDto {
  // Obligatorio. 1..200 caracteres. El uso de `!` es solo para satisfacer a
  // TypeScript: class-validator garantiza en runtime que existe.
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  title!: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string;

  // Se reutiliza el tipo del dominio (TaskPriority) para asegurar que los
  // valores aceptados aquí y en el dominio estén siempre sincronizados.
  @IsOptional()
  @IsEnum(['low', 'medium', 'high'])
  priority?: TaskPriority;

  // Se valida el FORMATO de la fecha aquí (string ISO). La regla "no estar
  // en el pasado" se valida en el use case CreateTask (DueDateInPast).
  @IsOptional()
  @IsDateString()
  dueDate?: string;
}
