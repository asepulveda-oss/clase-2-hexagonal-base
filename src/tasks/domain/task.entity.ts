/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Domain  (🟢 EL CENTRO del hexágono)
 * 📄 ARCHIVO: task.entity.ts
 * 🎯 ROL: Entidad de dominio "Task". Representa el modelo conceptual del
 *         negocio (qué es una tarea para nuestra aplicación).
 *
 * 📘 QUÉ APLICA DE HEXAGONAL AQUÍ:
 *   - Esta clase vive en el NÚCLEO del hexágono. Modela el "qué" del negocio,
 *     independiente del "cómo" se persiste o se expone hacia afuera.
 *   - REGLA DE ORO: el dominio NO depende de nadie hacia afuera.
 *       ✅ Solo importa otras piezas del dominio (Subtask).
 *       ❌ NO importa @nestjs/*, typeorm, class-validator, express, etc.
 *   - Si en el futuro se reemplaza NestJS por otro framework o SQLite por
 *     Postgres, este archivo NO se modifica. Eso es la "inversión de
 *     dependencias" (la D de SOLID) en acción.
 *
 * 🩹 DEUDA INTENCIONAL (Clase 2 — dominio ANÉMICO):
 *   - La entidad es básicamente un "contenedor de datos" con un constructor.
 *   - No tiene comportamiento de negocio (no expone complete(), cancel(),
 *     addSubtask()). Esa lógica vive en los USE CASES de la capa application.
 *   - El único método "de dominio" es isOverdue(), porque es una derivación
 *     PURA de los datos (no muta nada y no rompe invariantes).
 *
 * ➡️ EN LA CLASE 3 (DDD táctico):
 *   - status, priority, title y dueDate pasarán a ser Value Objects.
 *   - Aparecerán métodos como task.complete(), task.addSubtask(), etc., y
 *     las reglas migrarán desde los use cases hacia esta entidad.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { Subtask } from './subtask.entity';

// 🩹 Clase 2: los estados y prioridades son uniones de strings (primitive
//    obsession). El dominio NO garantiza por construcción que una Task tenga
//    un status válido; solo confía en TypeScript en tiempo de compilación.
//    En la Clase 3 esto pasará a Value Objects que sí garantizan invariantes.
export type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'cancelled';
export type TaskPriority = 'low' | 'medium' | 'high';

export class Task {
  // 🩹 Campos PÚBLICOS y mutables: cualquier capa puede hacer
  //    task.status = 'completed' desde fuera. Eso es justamente lo que
  //    permite a los use cases mutar la entidad por fuera, y es lo que el
  //    dominio rico de la Clase 3 cerrará (campos privados + métodos).
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: Date | null;
  subtasks: Subtask[];
  createdAt: Date;
  updatedAt: Date;

  // Constructor "tonto": acepta TODOS los campos ya validados desde fuera.
  // No valida nada por sí mismo; esa responsabilidad está delegada en los
  // use cases. En la Clase 3 esto se reemplaza por una factory
  // Task.create(...) que sí valida invariantes y deja la entidad en estado
  // consistente desde el momento de su creación.
  constructor(props: {
    id: string;
    title: string;
    description: string | null;
    status: TaskStatus;
    priority: TaskPriority;
    dueDate: Date | null;
    subtasks: Subtask[];
    createdAt: Date;
    updatedAt: Date;
  }) {
    this.id = props.id;
    this.title = props.title;
    this.description = props.description;
    this.status = props.status;
    this.priority = props.priority;
    this.dueDate = props.dueDate;
    this.subtasks = props.subtasks;
    this.createdAt = props.createdAt;
    this.updatedAt = props.updatedAt;
  }

  /**
   * Único método "de dominio" en esta entidad anémica.
   * Es una derivación PURA: no muta estado y no llama infraestructura,
   * solo responde una pregunta a partir de los datos que ya posee.
   *
   * 💡 Por qué vive AQUÍ y no en el use case:
   *    - La regla "está vencida" depende únicamente de la propia Task
   *      (dueDate + status + ahora). No necesita repositorios ni servicios.
   *    - Al estar en el dominio, el presenter, los use cases y los tests
   *      consultan la MISMA fuente de verdad y no se duplica la regla.
   */
  isOverdue(now: Date = new Date()): boolean {
    if (this.dueDate === null) return false;
    if (this.status === 'completed' || this.status === 'cancelled') {
      return false;
    }
    return this.dueDate.getTime() < now.getTime();
  }
}
