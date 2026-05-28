/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Domain  →  errors/
 * 📄 ARCHIVO: task-not-found.error.ts
 * 🎯 ROL: Error de dominio "la Task buscada no existe".
 *
 * 📘 QUÉ APLICA DE HEXAGONAL:
 *   - El use case recibe `null` del puerto cuando no hay tarea y traduce ese
 *     `null` en este DomainError. NUNCA lanza directamente
 *     `NotFoundException` de Nest.
 *   - El DomainExceptionFilter lo mapea a HTTP 404 (ver
 *     infrastructure/http/filters/domain-exception.filter.ts).
 *   - El mismo error se ve en HTTP y en los tests unitarios: un único
 *     lenguaje de dominio, sin acoplarse al transporte.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { DomainError } from './domain-error';

export class TaskNotFound extends DomainError {
  constructor(id: string) {
    super(`No existe una tarea con id "${id}".`);
  }
}
