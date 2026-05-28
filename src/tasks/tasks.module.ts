/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📄 ARCHIVO: tasks.module.ts
 * 🎯 ROL: 🔧 WIRING (cableado) del bounded context Tasks.
 *         Aquí se DECIDE qué adaptador concreto resuelve cada puerto y se
 *         declaran todos los proveedores que Nest debe inyectar.
 *
 * 📘 QUÉ APLICA DE HEXAGONAL AQUÍ — la pieza más visual:
 *   - Este módulo es el "tablero de configuración" del hexágono. Cada
 *     decisión de inyección que se toma aquí materializa una elección de
 *     arquitectura. Ninguna otra capa elige adaptadores; solo este archivo.
 *   - Tres bloques importantes:
 *       1) controllers: registra el ADAPTADOR PRIMARIO (HTTP).
 *       2) providers (use cases): la capa application.
 *       3) providers (puerto → adaptador): la inversión de dependencias
 *          MATERIALIZADA con un Symbol como token.
 *
 * 💡 EL "MOMENTO MÁGICO" CONCRETADO EN UNA LÍNEA:
 *   - Cambiar `useClass: InMemoryTaskRepository` por
 *     `useClass: TypeOrmTaskRepository` (o viceversa) intercambia el
 *     adaptador de persistencia para TODA la aplicación.
 *   - No hay que tocar ni el dominio ni los use cases. Eso solo es posible
 *     porque ellos dependen del PUERTO (TaskRepositoryPort), no del
 *     adaptador concreto.
 *
 * 🩹 OBSERVACIÓN PARA EL ALUMNO:
 *   - En esta clase el módulo está configurado con InMemoryTaskRepository
 *     para facilitar el arranque y los experimentos sin esquema de BD.
 *   - Para usar SQLite con TypeORM (el adaptador "real"), basta con cambiar
 *     `useClass` por TypeOrmTaskRepository y dejar el TypeOrmModule.forRoot
 *     del AppModule activo.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { TaskOrmEntity } from './infrastructure/persistence/typeorm/task.orm-entity';
import { SubtaskOrmEntity } from './infrastructure/persistence/typeorm/subtask.orm-entity';
// 👇 Adaptador alternativo (TypeORM + SQLite). Está comentado porque ahora
//    está activo el InMemoryTaskRepository. Para usar SQLite, descomenta
//    este import y cambia el `useClass` de abajo por TypeOrmTaskRepository.
//    No hay que tocar nada más en toda la aplicación.
// import { TypeOrmTaskRepository } from './infrastructure/persistence/typeorm/typeorm-task.repository';
import { TasksController } from './infrastructure/http/tasks.controller';

import { CreateTaskUseCase } from './application/use-cases/create-task.use-case';
import { FindAllTasksUseCase } from './application/use-cases/find-all-tasks.use-case';
import { FindTaskByIdUseCase } from './application/use-cases/find-task-by-id.use-case';
import { UpdateTaskUseCase } from './application/use-cases/update-task.use-case';
import { CompleteTaskUseCase } from './application/use-cases/complete-task.use-case';
import { CancelTaskUseCase } from './application/use-cases/cancel-task.use-case';
import { DeleteTaskUseCase } from './application/use-cases/delete-task.use-case';
import { AddSubtaskUseCase } from './application/use-cases/add-subtask.use-case';
import { CompleteSubtaskUseCase } from './application/use-cases/complete-subtask.use-case';
import { DeleteSubtaskUseCase } from './application/use-cases/delete-subtask.use-case';

import { TASK_REPOSITORY } from './tasks.tokens';
import { InMemoryTaskRepository } from './infrastructure/persistence/in-memory/in-memory-task.repository';

@Module({
  // Se importa el feature de TypeORM con las entidades de PERSISTENCIA
  // (no las de dominio). Esto registra los Repository<TaskOrmEntity> y
  // Repository<SubtaskOrmEntity> que el adaptador TypeOrmTaskRepository
  // inyecta.
  imports: [TypeOrmModule.forFeature([TaskOrmEntity, SubtaskOrmEntity])],

  // Registro del ADAPTADOR PRIMARIO (HTTP).
  controllers: [TasksController],

  providers: [
    // ── Use cases (capa application) ──────────────────────────────────────
    // Cada caso de uso es un provider individual: Nest los instancia y se
    // los pasa al controller por inyección de constructor.
    CreateTaskUseCase,
    FindAllTasksUseCase,
    FindTaskByIdUseCase,
    UpdateTaskUseCase,
    CompleteTaskUseCase,
    CancelTaskUseCase,
    DeleteTaskUseCase,
    AddSubtaskUseCase,
    CompleteSubtaskUseCase,
    DeleteSubtaskUseCase,

    // ── Wiring del PUERTO a su ADAPTADOR concreto ─────────────────────────
    // ⬇️ LA LÍNEA MÁS IMPORTANTE DE TODA LA ARQUITECTURA HEXAGONAL.
    //    - `provide: TASK_REPOSITORY` → registra el Symbol como "nombre" del
    //      puerto. Cualquier use case que pida @Inject(TASK_REPOSITORY) lo
    //      verá resuelto a la clase indicada en `useClass`.
    //    - `useClass: InMemoryTaskRepository` → elige el adaptador. Para
    //      usar SQLite cámbialo por TypeOrmTaskRepository. NADA MÁS HAY QUE
    //      TOCAR en toda la aplicación.
    {
      provide: TASK_REPOSITORY,
      useClass: InMemoryTaskRepository,
    },
  ],
})
export class TasksModule {}
