/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Domain  →  ports/  (🔑 PUERTO DE SALIDA / Driven port)
 * 📄 ARCHIVO: task.repository.port.ts
 * 🎯 ROL: PUERTO de salida. Es el CONTRATO que el dominio EXIGE para poder
 *         persistir y recuperar tareas, sin saber con qué tecnología se hace.
 *
 * 📘 QUÉ APLICA DE HEXAGONAL AQUÍ — la pieza más importante de la clase:
 *   - Es una INTERFAZ definida dentro de la capa de DOMINIO.
 *   - El dominio declara "necesito un repositorio que sepa hacer save,
 *     findAll, findById, findByStatus y delete", pero NO dice "esto es
 *     TypeORM, MongoDB, un array en memoria o una hoja de cálculo".
 *   - Quienes IMPLEMENTAN esta interfaz son los ADAPTADORES de salida que
 *     viven en infrastructure/persistence/* (TypeOrmTaskRepository,
 *     InMemoryTaskRepository). La dirección de la dependencia se INVIERTE:
 *
 *       application/use-cases  ──depende-de──▶  TaskRepositoryPort (domain)
 *                                                       ▲
 *                                                       │ implements
 *                                  infrastructure/persistence/*  (adapters)
 *
 *   - Esto materializa la "D" de SOLID (Dependency Inversion Principle).
 *
 * ⚠️ LO QUE NUNCA DEBE APARECER EN ESTE ARCHIVO:
 *   - @Injectable(), @InjectRepository, typeorm, Repository<T> o cualquier
 *     tipo que dependa de un motor concreto.
 *   - El puerto habla SOLO en términos de tipos del dominio (Task,
 *     TaskStatus). Si aquí apareciera un import de typeorm, la arquitectura
 *     estaría rota.
 *
 * 💡 POR QUÉ ES UNA `interface` Y NO UNA CLASE ABSTRACTA:
 *   - En TypeScript, las `interface` desaparecen en tiempo de ejecución, por
 *     lo que no se pueden usar como token de inyección directamente.
 *   - La solución es el Symbol TASK_REPOSITORY (ver tasks.tokens.ts) que
 *     funciona como "nombre" del puerto y se inyecta con
 *     @Inject(TASK_REPOSITORY).
 *
 * 🧪 EL MOMENTO MÁGICO:
 *   - Los tests pasan `new InMemoryTaskRepository()` al use case y listo.
 *   - La aplicación en producción pasa `TypeOrmTaskRepository`. La firma del
 *     puerto es la misma; el adaptador concreto cambia. El use case ni
 *     siquiera se entera.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { Task, TaskStatus } from '../task.entity';

export interface TaskRepositoryPort {
  // Persistir (insert o update). El adaptador decide si es un UPSERT real o
  // dos operaciones separadas; al dominio no le importa el detalle.
  save(task: Task): Promise<Task>;

  // Recuperar todas las tareas. El orden lo decide el adaptador (en ambas
  // implementaciones actuales es createdAt DESC, pero no es un contrato
  // estricto del puerto).
  findAll(): Promise<Task[]>;

  // Devuelve null cuando no existe la tarea con ese id. Esta convención
  // explícita permite a los use cases decidir si lanzar TaskNotFound u otra
  // cosa según el contexto.
  findById(id: string): Promise<Task | null>;

  findByStatus(status: TaskStatus): Promise<Task[]>;

  // Borrado físico. La regla "¿se puede borrar?" la valida el use case ANTES
  // de llamar a este método.
  delete(id: string): Promise<void>;
}
