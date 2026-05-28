/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Domain  →  errors/
 * 📄 ARCHIVO: due-date-in-past.error.ts
 * 🎯 ROL: La fecha de vencimiento (dueDate) no puede ser pasada al crear o
 *         reprogramar una Task.
 *
 * 📘 QUÉ APLICA DE HEXAGONAL:
 *   - Se evalúa en los use cases CreateTask y UpdateTask comparando contra
 *     new Date() (o Date.now()) y se lanza cuando la fecha entrante ya pasó.
 *   - El filter lo traduce a HTTP 400 Bad Request.
 *   - Al igual que TaskTitleRequired: el DTO podría chequear que sea un
 *     IsDateString, pero "no estar en el pasado" es una regla SEMÁNTICA del
 *     negocio, no de formato; por eso vive en el dominio.
 *
 * ⚠️ NOTA SOBRE isOverdue (no confundir):
 *   - isOverdue() (en la entidad) es la consulta "¿esta Task ya venció?",
 *     que observa el ESTADO ACTUAL. Es esperable que devuelva true para
 *     tareas viejas que no se completaron.
 *   - DueDateInPast es la regla "no se puede crear o reprogramar con una
 *     fecha pasada". Son dos conceptos distintos aunque compartan la
 *     comparación numérica "<".
 *
 * ➡️ EN LA CLASE 3 esta regla vivirá en el Value Object DueDate.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { DomainError } from './domain-error';

export class DueDateInPast extends DomainError {
  constructor(dueDate: Date) {
    super(
      `La fecha de vencimiento no puede estar en el pasado ` +
        `(recibida: ${dueDate.toISOString()}).`,
    );
  }
}
