/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📄 ARCHIVO: app.module.ts
 * 🎯 ROL: Módulo raíz de la aplicación Nest. Configura la conexión a la
 *         base de datos a nivel global y enlaza los módulos de cada
 *         bounded context (aquí solo TasksModule).
 *
 * 📘 QUÉ APLICA DE HEXAGONAL AQUÍ:
 *   - La conexión a la base de datos (TypeORM + SQLite) se declara UNA SOLA
 *     VEZ aquí, en el módulo raíz, como pieza de INFRAESTRUCTURA global.
 *   - Observa con atención: las únicas entidades que se registran son las
 *     de PERSISTENCIA (TaskOrmEntity, SubtaskOrmEntity), nunca las del
 *     DOMINIO (Task, Subtask). Esa separación es justamente lo que se
 *     enseña en la Clase 2.
 *   - El dominio sigue sin enterarse de qué motor de base de datos hay
 *     debajo: solo TypeOrmTaskRepository (el adaptador) lo conoce.
 *
 * 💡 CONTRASTE CON LA CLASE 1:
 *   - En la Clase 1 (todo dentro de un TasksService) la conexión y la
 *     entidad estaban mezcladas con la lógica de negocio. Aquí la BD es
 *     solo infraestructura conectada por configuración; el dominio no la ve.
 *
 * ⚠️ PRODUCCIÓN:
 *   - `synchronize: true` es práctico para el taller (TypeORM crea/actualiza
 *     el esquema automáticamente). En producción NUNCA debe usarse: se
 *     trabaja con migraciones explícitas.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TaskOrmEntity } from './tasks/infrastructure/persistence/typeorm/task.orm-entity';
import { SubtaskOrmEntity } from './tasks/infrastructure/persistence/typeorm/subtask.orm-entity';
import { TasksModule } from './tasks/tasks.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      // sql.js = SQLite en WebAssembly: corre sin compilación nativa, ideal
      // para entornos de taller donde puede no haber un toolchain de C.
      // `location` + `autoSave` persisten la BD a un archivo del proyecto.
      type: 'sqljs',
      location: 'clase-2-hexagonal.sqlite',
      autoSave: true,
      // Aquí se registran las DOS entidades de PERSISTENCIA (tasks +
      // subtasks). Las entidades de DOMINIO (Task / Subtask) NO viven aquí.
      // Esa frontera es lo más importante de la arquitectura.
      entities: [TaskOrmEntity, SubtaskOrmEntity],
      synchronize: true, // OK para el taller; en producción se usan migraciones.
    }),
    TasksModule,
  ],
})
export class AppModule {}
