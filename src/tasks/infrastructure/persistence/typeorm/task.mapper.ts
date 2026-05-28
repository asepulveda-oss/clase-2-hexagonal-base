/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Infrastructure  →  persistence/typeorm/
 * 📄 ARCHIVO: task.mapper.ts
 * 🎯 ROL: 🔁 Mapper bidireccional ENTRE el modelo de PERSISTENCIA
 *         (TaskOrmEntity / SubtaskOrmEntity) y el modelo de DOMINIO
 *         (Task / Subtask).
 *
 * 📘 QUÉ APLICA DE HEXAGONAL AQUÍ:
 *   - Esta es la pieza que materializa "dominio y persistencia son DOS
 *     modelos distintos". Sin un mapper, la tentación sería usar la entidad
 *     ORM directamente en los use cases, y el dominio quedaría acoplado a
 *     decoradores de TypeORM.
 *   - Los use cases nunca ven TaskOrmEntity. El adaptador
 *     TypeOrmTaskRepository invoca este mapper en cada operación de lectura
 *     o escritura.
 *
 *       Lectura:   BD ──▶ TaskOrmEntity ──TaskMapper.toDomain──▶ Task
 *       Escritura: Task ──TaskMapper.toOrm──▶ TaskOrmEntity ──▶ BD
 *
 * ⚠️ POR QUÉ ES STATIC:
 *   - El mapper es una función pura: no tiene estado, no necesita inyección.
 *     Definir métodos estáticos hace evidente que no hay efectos colaterales
 *     ni dependencia adicional que se pueda mockear.
 *
 * 💡 PARA EL ALUMNO:
 *   - Fíjate que en toDomain se hace `orm.status as TaskStatus`. Eso es un
 *     "salto de fe": confiamos en que la BD guardó un valor válido. En la
 *     Clase 3, cuando status sea un Value Object, esta conversión incluirá
 *     validación.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { Task, TaskPriority, TaskStatus } from '../../../domain/task.entity';
import { Subtask } from '../../../domain/subtask.entity';
import { TaskOrmEntity } from './task.orm-entity';
import { SubtaskOrmEntity } from './subtask.orm-entity';

export class TaskMapper {
  // De BD a dominio. Se invoca en findAll, findById y findByStatus para
  // entregar a los use cases entidades de dominio puras.
  static toDomain(orm: TaskOrmEntity): Task {
    const subtasks = (orm.subtasks ?? []).map(
      (s) =>
        new Subtask({
          id: s.id,
          title: s.title,
          completed: s.completed,
        }),
    );

    return new Task({
      id: orm.id,
      title: orm.title,
      description: orm.description,
      // Casts: confiamos en lo que la BD ya tiene. En la Clase 3, los VO
      // validan al construirse.
      status: orm.status as TaskStatus,
      priority: orm.priority as TaskPriority,
      dueDate: orm.dueDate,
      subtasks,
      createdAt: orm.createdAt,
      updatedAt: orm.updatedAt,
    });
  }

  // De dominio a BD. Se invoca en save para preparar el shape que TypeORM
  // espera. Importante: se asigna taskId en cada subtask para mantener la
  // relación coherente (no se confía solo en `cascade`).
  static toOrm(task: Task): TaskOrmEntity {
    const orm = new TaskOrmEntity();
    orm.id = task.id;
    orm.title = task.title;
    orm.description = task.description;
    orm.status = task.status;
    orm.priority = task.priority;
    orm.dueDate = task.dueDate;
    orm.createdAt = task.createdAt;
    orm.updatedAt = task.updatedAt;

    orm.subtasks = task.subtasks.map((s) => {
      const sOrm = new SubtaskOrmEntity();
      sOrm.id = s.id;
      sOrm.title = s.title;
      sOrm.completed = s.completed;
      sOrm.taskId = task.id; // FK explícita: une la subtask con su task madre.
      return sOrm;
    });

    return orm;
  }
}
