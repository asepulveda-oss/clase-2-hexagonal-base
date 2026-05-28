/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Infrastructure  →  http/filters/
 * 📄 ARCHIVO: domain-exception.filter.ts
 * 🎯 ROL: 🗺️ TRADUCTOR de errores de DOMINIO a respuestas HTTP.
 *         Es el único lugar de la app donde se decide qué código HTTP le
 *         corresponde a cada DomainError.
 *
 * 📘 QUÉ APLICA DE HEXAGONAL AQUÍ — pieza clave:
 *   - Los use cases y el dominio lanzan errores PUROS (DomainError). Eso les
 *     permite no depender de Nest, Express, ni de HTTP en absoluto.
 *   - El "traductor" entre dos mundos (dominio ↔ HTTP) vive AQUÍ, en el
 *     borde primario, exactamente como manda hexagonal:
 *
 *       Use case lanza:  TaskNotFound
 *                          │
 *                          ▼ (DomainError borbotea hasta el filter)
 *       Filter responde:   HTTP 404 con body { statusCode, error, message }
 *
 *   - @Catch(DomainError) captura TODA la jerarquía con un solo decorador
 *     (gracias a que `DomainError` es la clase base).
 *
 * 💡 POR QUÉ ESTÁ EN INFRASTRUCTURE Y NO EN APPLICATION:
 *   - Conoce a Express (Response) y a Nest (HttpStatus). Eso es
 *     infraestructura HTTP pura.
 *   - Si mañana se reemplaza Nest/Express por Fastify, este archivo se
 *     reescribe para Fastify; los use cases NO se tocan. Esa es la magia.
 *
 * 📘 MAPEO ELEGIDO:
 *   - TaskNotFound, SubtaskNotFound                   → 404 (Not Found)
 *   - InvalidTaskStatusTransition, TaskHasPendingSubtasks → 409 (Conflict)
 *   - TaskTitleRequired, DueDateInPast                → 400 (Bad Request)
 *   - Cualquier otro DomainError no contemplado       → 500 (defensa)
 * ═══════════════════════════════════════════════════════════════════════════
 */

import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
} from '@nestjs/common';
import type { Response } from 'express';

import {
  DomainError,
  DueDateInPast,
  InvalidTaskStatusTransition,
  SubtaskNotFound,
  TaskHasPendingSubtasks,
  TaskNotFound,
  TaskTitleRequired,
} from '../../../domain/errors';

@Catch(DomainError)
export class DomainExceptionFilter implements ExceptionFilter {
  catch(error: DomainError, host: ArgumentsHost): void {
    // El filter solo tiene sentido para el contexto HTTP. Si el día de
    // mañana se añade GraphQL/WS, habría que adaptar este método.
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    const status = this.toHttpStatus(error);

    // Body de error estandarizado para que el cliente siempre vea el mismo
    // shape: { statusCode, error, message }.
    response.status(status).json({
      statusCode: status,
      error: error.name,
      message: error.message,
    });
  }

  // Decisión central: dominio → HTTP. Si se agrega un nuevo DomainError,
  // hay que recordar mapearlo aquí. Mientras no se mapee, queda como 500
  // (defensa explícita en lugar de un comportamiento implícito).
  private toHttpStatus(error: DomainError): number {
    // Recurso inexistente → 404.
    if (error instanceof TaskNotFound || error instanceof SubtaskNotFound) {
      return HttpStatus.NOT_FOUND;
    }

    // Conflicto con el estado actual del recurso → 409.
    // (La task existe, pero no puede transicionar o tiene subtareas pendientes.)
    if (
      error instanceof InvalidTaskStatusTransition ||
      error instanceof TaskHasPendingSubtasks
    ) {
      return HttpStatus.CONFLICT;
    }

    // Datos de entrada inválidos en términos del NEGOCIO (no de formato) → 400.
    if (
      error instanceof TaskTitleRequired ||
      error instanceof DueDateInPast
    ) {
      return HttpStatus.BAD_REQUEST;
    }

    // Defensa: cualquier DomainError no contemplado se mapea a 500 para
    // forzar a los desarrolladores a agregar el mapeo explícito al crear
    // nuevos errores de dominio.
    return HttpStatus.INTERNAL_SERVER_ERROR;
  }
}
