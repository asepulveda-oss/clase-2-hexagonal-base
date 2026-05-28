/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Domain  →  errors/
 * 📄 ARCHIVO: task-title-required.error.ts
 * 🎯 ROL: El título de una Task (o de una Subtask) no puede ser vacío ni
 *         estar formado solo por espacios en blanco.
 *
 * 📘 POR QUÉ ES UN ERROR DE DOMINIO Y NO SOLO DE DTO:
 *   - El DTO (class-validator) ya valida la entrada en el BORDE HTTP. ¿Por
 *     qué entonces duplicar la regla aquí?
 *   - Porque la validez del título no es solo "una request bien formada":
 *     es una REGLA DE NEGOCIO del dominio. Si mañana se expone un endpoint
 *     gRPC o se invoca el use case desde un script CLI, esa entrada NO pasa
 *     por el DTO HTTP, pero la regla sigue siendo válida y debe respetarse.
 *   - El DTO es la defensa en el borde; el DomainError es la verdad última
 *     del negocio.
 *
 * 📘 QUÉ APLICA DE HEXAGONAL:
 *   - Lo lanzan los use cases CreateTask, UpdateTask y AddSubtask después
 *     de hacer .trim() al título. Se mapea a HTTP 400 (Bad Request).
 *
 * ➡️ EN LA CLASE 3 esta regla vivirá dentro del Value Object Title, que se
 *    auto-valida en su constructor y hace imposible llegar a tener una Task
 *    con título vacío en memoria.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { DomainError } from './domain-error';

export class TaskTitleRequired extends DomainError {
  constructor() {
    super('El título es obligatorio y no puede estar vacío.');
  }
}
