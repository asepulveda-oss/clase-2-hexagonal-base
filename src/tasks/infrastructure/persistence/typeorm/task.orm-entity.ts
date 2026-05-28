/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Infrastructure  →  persistence/typeorm/
 * 📄 ARCHIVO: task.orm-entity.ts
 * 🎯 ROL: Entidad de PERSISTENCIA con TypeORM. Representa la tabla `tasks`
 *         en la base de datos. NO ES la entidad de dominio.
 *
 * 📘 QUÉ APLICA DE HEXAGONAL AQUÍ — distinción crucial:
 *   - Dominio (Task) ≠ Persistencia (TaskOrmEntity). Son dos modelos
 *     SEPARADOS, cada uno con su propia razón de existir:
 *       • Task         → modelo del NEGOCIO (qué es una tarea).
 *       • TaskOrmEntity → modelo de la TABLA (cómo se guarda en SQL).
 *   - El TaskMapper hace el puente entre ambos.
 *   - Esta separación permite que cambien de forma independiente:
 *       • Si el dominio gana un campo derivado (sin almacenar) → no toca BD.
 *       • Si se reorganiza la BD (índices, splits, joins) → no toca dominio.
 *
 * 🩹 OBSERVACIONES DE LA CLASE 2:
 *   - status y priority se almacenan como `varchar` sin restricciones de
 *     valor a nivel de tabla. En la Clase 3, cuando sean Value Objects,
 *     podrían persistirse igual pero con un mapper más estricto.
 *
 * 💡 SYNCHRONIZE EN APP.MODULE:
 *   - En el AppModule está `synchronize: true`, lo que hace que TypeORM
 *     genere/actualice el esquema automáticamente a partir de estas
 *     entidades. Es práctico para el taller pero NO debe usarse en
 *     producción: en producción se usan migraciones explícitas.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { Column, Entity, OneToMany, PrimaryColumn } from 'typeorm';
import { SubtaskOrmEntity } from './subtask.orm-entity';

@Entity({ name: 'tasks' })
export class TaskOrmEntity {
  // UUID v4: 36 caracteres incluyendo guiones. PrimaryColumn (no
  // PrimaryGeneratedColumn) porque el id lo genera el dominio (uuidv4() en
  // los use cases), no la base de datos.
  @PrimaryColumn({ type: 'varchar', length: 36 })
  id!: string;

  @Column({ type: 'varchar', length: 200 })
  title!: string;

  @Column({ type: 'text', nullable: true })
  description!: string | null;

  // 🩹 En la Clase 2 esto se persiste como un string suelto, sin garantía a
  //    nivel de tipos en BD de que sea uno de los 4 valores válidos.
  //    ➡️ En la Clase 3 el dominio lo respaldará con un Value Object que
  //       valide el conjunto cerrado de valores antes de persistir.
  @Column({ type: 'varchar', length: 20 })
  status!: string;

  @Column({ type: 'varchar', length: 20 })
  priority!: string;

  @Column({ type: 'datetime', nullable: true })
  dueDate!: Date | null;

  // Relación 1:N con subtareas:
  //   • cascade: true   → al guardar la task también se guardan sus subtasks.
  //   • eager: true     → las subtasks se cargan automáticamente con la task.
  //   • onDelete: CASCADE → borrar la task borra sus subtasks en la BD.
  // Estos detalles son INFRAESTRUCTURA; el dominio solo ve "una task con su
  // lista de subtasks dentro".
  @OneToMany(() => SubtaskOrmEntity, (subtask) => subtask.task, {
    cascade: true,
    eager: true,
    onDelete: 'CASCADE',
  })
  subtasks!: SubtaskOrmEntity[];

  @Column({ type: 'datetime' })
  createdAt!: Date;

  @Column({ type: 'datetime' })
  updatedAt!: Date;
}
