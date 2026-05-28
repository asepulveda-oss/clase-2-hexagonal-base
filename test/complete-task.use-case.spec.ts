/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📄 ARCHIVO: complete-task.use-case.spec.ts
 * 🎯 RESPONSABILIDAD: Probar el CompleteTaskUseCase usando el ADAPTADOR REAL
 *                     InMemoryTaskRepository. Sin base de datos. Sin Nest.
 *                     Sin mockear TypeORM.
 *
 * 📘 ¡EL MOMENTO MÁGICO! — Compará con la CLASE 1:
 *   👉 En la Clase 1, testear "no se puede completar con subtareas
 *      pendientes" obligaba a:
 *        - Crear un módulo Nest de prueba (Test.createTestingModule).
 *        - Mockear getRepositoryToken(Task) con jest.fn() para findOne y
 *          save (~30 líneas de boilerplate para 2 líneas de regla).
 *
 *   Aquí:
 *        - Instanciamos el adaptador in-memory real (implementa el puerto).
 *        - Hacemos `new CompleteTaskUseCase(repo)` directamente, sin Nest.
 *        - El test lee como prosa.
 *
 *   👉 Y fijate: este test ejercita el MISMO InMemoryTaskRepository que
 *      podemos enchufar en producción cambiando una línea del módulo. El
 *      adaptador es intercambiable porque ambos cumplen el MISMO puerto.
 *
 *   Se prueban las DOS reglas que viven en el use case en esta Clase 2:
 *     1) La INVARIANTE ESTRELLA (subtareas pendientes).
 *     2) La transición inválida (tarea terminal).
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { CompleteTaskUseCase } from '../src/tasks/application/use-cases/complete-task.use-case';
import { InMemoryTaskRepository } from '../src/tasks/infrastructure/persistence/in-memory/in-memory-task.repository';
import { Task, TaskStatus } from '../src/tasks/domain/task.entity';
import { Subtask } from '../src/tasks/domain/subtask.entity';
import {
  InvalidTaskStatusTransition,
  TaskHasPendingSubtasks,
  TaskNotFound,
} from '../src/tasks/domain/errors';

function makeTask(overrides: Partial<Task> = {}): Task {
  const now = new Date();
  return new Task({
    id: '1',
    title: 'demo',
    description: null,
    status: 'pending' as TaskStatus,
    priority: 'medium',
    dueDate: null,
    subtasks: [],
    createdAt: now,
    updatedAt: now,
    ...overrides,
  });
}

function makeSubtask(completed: boolean, id = 's1'): Subtask {
  return new Subtask({ id, title: 'sub', completed });
}

describe('CompleteTaskUseCase (con InMemoryTaskRepository real, sin BD)', () => {
  let repo: InMemoryTaskRepository;
  let useCase: CompleteTaskUseCase;

  beforeEach(() => {
    repo = new InMemoryTaskRepository();
    useCase = new CompleteTaskUseCase(repo);
  });

  it('completa una tarea pendiente sin subtareas', async () => {
    await repo.save(makeTask({ id: '1', status: 'pending' }));

    const result = await useCase.execute('1');

    expect(result.status).toBe('completed');
  });

  it('completa una tarea cuando TODAS sus subtareas están completas', async () => {
    await repo.save(
      makeTask({
        id: '1',
        status: 'in_progress',
        subtasks: [makeSubtask(true, 'a'), makeSubtask(true, 'b')],
      }),
    );

    const result = await useCase.execute('1');

    expect(result.status).toBe('completed');
  });

  // ── INVARIANTE ESTRELLA ─────────────────────────────────────────────────
  it('RECHAZA completar si hay subtareas pendientes (invariante estrella)', async () => {
    await repo.save(
      makeTask({
        id: '1',
        status: 'in_progress',
        subtasks: [makeSubtask(true, 'a'), makeSubtask(false, 'b')],
      }),
    );

    await expect(useCase.execute('1')).rejects.toBeInstanceOf(
      TaskHasPendingSubtasks,
    );

    // Y la tarea NO debe haber cambiado de estado.
    const stillThere = await repo.findById('1');
    expect(stillThere?.status).toBe('in_progress');
  });

  // ── TRANSICIÓN INVÁLIDA ─────────────────────────────────────────────────
  it('RECHAZA completar una tarea cancelada (transición inválida, terminal)', async () => {
    await repo.save(makeTask({ id: '1', status: 'cancelled' }));

    await expect(useCase.execute('1')).rejects.toBeInstanceOf(
      InvalidTaskStatusTransition,
    );
  });

  it('RECHAZA completar una tarea ya completada (transición inválida, terminal)', async () => {
    await repo.save(makeTask({ id: '1', status: 'completed' }));

    await expect(useCase.execute('1')).rejects.toBeInstanceOf(
      InvalidTaskStatusTransition,
    );
  });

  it('lanza TaskNotFound si la tarea no existe', async () => {
    await expect(useCase.execute('no-existe')).rejects.toBeInstanceOf(
      TaskNotFound,
    );
  });
});
