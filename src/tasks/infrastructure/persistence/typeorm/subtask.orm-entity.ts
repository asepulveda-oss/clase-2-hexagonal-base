/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Infrastructure  →  persistence/typeorm/
 * 📄 ARCHIVO: subtask.orm-entity.ts
 * 🎯 ROL: Entidad de PERSISTENCIA con TypeORM. Representa la tabla
 *         `subtasks`. NO es Subtask del dominio.
 *
 * 📘 QUÉ APLICA DE HEXAGONAL AQUÍ:
 *   - Igual que TaskOrmEntity: este es el modelo de la TABLA, no del
 *     dominio. La traducción de un mundo al otro la hace TaskMapper.
 *   - La existencia de un ManyToOne con `taskId` explícito es propia de la
 *     persistencia relacional. El dominio no conoce esa clave foránea; el
 *     dominio solo "ve" que una Task tiene una colección de Subtasks.
 *
 * 💡 PARA EL ALUMNO:
 *   - Observa que aquí HAY referencia inversa a TaskOrmEntity. Eso es OK
 *     porque ambas viven en infraestructura. En el dominio NUNCA debería
 *     existir una referencia bidireccional gestionada por el ORM.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
} from 'typeorm';
import { TaskOrmEntity } from './task.orm-entity';

@Entity({ name: 'subtasks' })
export class SubtaskOrmEntity {
  @PrimaryColumn({ type: 'varchar', length: 36 })
  id!: string;

  @Column({ type: 'varchar', length: 200 })
  title!: string;

  @Column({ type: 'boolean', default: false })
  completed!: boolean;

  // Lado "muchos" de la relación: muchas subtareas pertenecen a una task.
  // onDelete: CASCADE complementa la configuración de TaskOrmEntity: al
  // borrar una task, la BD borra automáticamente sus subtareas.
  @ManyToOne(() => TaskOrmEntity, (task) => task.subtasks, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'taskId' })
  task!: TaskOrmEntity;

  // FK explícita. Útil para que el mapper pueda asignar la relación al
  // construir SubtaskOrmEntity sin necesitar la TaskOrmEntity completa.
  @Column({ type: 'varchar', length: 36 })
  taskId!: string;
}
