/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Domain  (🟢 EL CENTRO del hexágono)
 * 📄 ARCHIVO: subtask.entity.ts
 * 🎯 ROL: Entidad de dominio "Subtask".
 *
 * 📘 QUÉ APLICA DE HEXAGONAL AQUÍ:
 *   - Pieza pura del dominio: sin decoradores, sin framework, sin BD.
 *   - Forma parte del "agregado" lógico Task → Subtask. En esta Clase 2 la
 *     relación se gestiona por convención (los use cases mantienen la
 *     consistencia); todavía no existe un Aggregate Root formal.
 *
 * 🩹 DEUDA INTENCIONAL (Clase 2 — ANÉMICA):
 *   - Solo expone datos públicos y mutables (id, title, completed).
 *   - El "marcar como completada" lo realiza el use case desde fuera,
 *     asignando subtask.completed = true. En la Clase 3 será
 *     subtask.complete() con la regla encapsulada en la entidad.
 *
 * ➡️ EN LA CLASE 3: el agregado raíz Task será quien cree y mute Subtasks
 *    a través de sus propios métodos (task.addSubtask, task.completeSubtask),
 *    y el código externo nunca tocará una Subtask directamente.
 * ═══════════════════════════════════════════════════════════════════════════
 */

export class Subtask {
  id: string;
  title: string;
  completed: boolean;

  constructor(props: { id: string; title: string; completed: boolean }) {
    this.id = props.id;
    this.title = props.title;
    this.completed = props.completed;
  }
}
