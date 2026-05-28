/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Infrastructure  →  http/dto/
 * 📄 ARCHIVO: update-task.dto.ts
 * 🎯 ROL: DTO de entrada para PATCH /tasks/:id. Semántica de actualización
 *         parcial: todos los campos son opcionales.
 *
 * 📘 QUÉ APLICA DE HEXAGONAL AQUÍ:
 *   - Igual que CreateTaskDto, vive en el adaptador HTTP. Valida el FORMATO
 *     de cada campo que llega; las reglas semánticas las aplica el use case.
 *
 * ⚠️ POR QUÉ NO INCLUYE `status` (importante):
 *   - Permitir que el cliente cambie `status` por aquí saltaría:
 *       • Las transiciones permitidas (pending → in_progress, etc.).
 *       • La invariante estrella (no completar con subtareas pendientes).
 *   - El cambio de estado se hace EXCLUSIVAMENTE por endpoints dedicados:
 *       PATCH /tasks/:id/complete  → CompleteTaskUseCase
 *       PATCH /tasks/:id/cancel    → CancelTaskUseCase
 *   - Esa decisión de diseño es defensa en el borde: aunque el use case ya
 *     valida, mejor no aceptar ni siquiera la oportunidad de equivocarse.
 *   - El ValidationPipe está configurado con forbidNonWhitelisted: true
 *     (ver main.ts), por lo que un body con `status` recibirá 400.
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

export class UpdateTaskDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  title?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string;

  @IsOptional()
  @IsEnum(['low', 'medium', 'high'])
  priority?: TaskPriority;

  @IsOptional()
  @IsDateString()
  dueDate?: string;
}
