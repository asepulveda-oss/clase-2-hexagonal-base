/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Infrastructure  →  persistence/in-memory/
 * 📄 ARCHIVO: in-memory-task.repository.ts
 * 🎯 ROL: SEGUNDO ADAPTADOR DE SALIDA que implementa el MISMO
 *         TaskRepositoryPort, guardando todo en un Map en memoria.
 *
 * ⚠️ LO QUE NUNCA DEBE HACER:
 *   - Contener lógica de negocio.
 *   - Conocer TypeORM o HTTP.
 *
 * 💡 POR QUÉ ESTÁ AQUÍ — ¡EL MOMENTO MÁGICO de la arquitectura!
 *   Este adaptador es la prueba viva del valor de los puertos:
 *
 *   1) En los TESTS se usa para probar los use cases SIN base de datos,
 *      sin Nest y sin mockear TypeORM. Ver test/complete-task.use-case.spec.ts.
 *
 *   2) En la aplicación, se puede cambiar TypeOrmTaskRepository por
 *      InMemoryTaskRepository tocando UNA línea en tasks.module.ts
 *      (useClass: ...). El dominio y los use cases NO se enteran.
 *
 *   👉 En la Clase 1 esto era impensable: el service dependía directamente
 *      de `Repository<Task>` de TypeORM. Para testear había que levantar una
 *      BD o escribir cerca de 30 líneas de mocks de TypeORM.
 *
 *   Se guardan COPIAS (clones) al leer y al escribir para imitar el
 *   aislamiento de una BD real: quien recibe una Task no puede mutar por
 *   referencia lo que está "persistido" en el Map.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { Injectable } from '@nestjs/common';

import { Task, TaskStatus } from '../../../domain/task.entity';
import { Subtask } from '../../../domain/subtask.entity';
import { TaskRepositoryPort } from '../../../domain/ports/task.repository.port';

@Injectable()
export class InMemoryTaskRepository implements TaskRepositoryPort {
  // Almacén interno. Es un detalle de implementación del adaptador; el
  // dominio no lo conoce ni puede acceder a él.
  private readonly store = new Map<string, Task>();

  async save(task: Task): Promise<Task> {
    // Se guarda un clon y se devuelve OTRO clon. Esto asegura que ni el
    // caller ni el repositorio compartan referencias mutables: igual que
    // ocurre con una BD real, lo "almacenado" es independiente de lo que
    // luego manipule el use case.
    this.store.set(task.id, this.clone(task));
    return this.clone(task);
  }

  async findAll(): Promise<Task[]> {
    return [...this.store.values()]
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .map((t) => this.clone(t));
  }

  async findById(id: string): Promise<Task | null> {
    const found = this.store.get(id);
    // Convención del puerto: null cuando no existe.
    return found ? this.clone(found) : null;
  }

  async findByStatus(status: TaskStatus): Promise<Task[]> {
    return [...this.store.values()]
      .filter((t) => t.status === status)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .map((t) => this.clone(t));
  }

  async delete(id: string): Promise<void> {
    this.store.delete(id);
  }

  // Clon profundo "a mano" para no acoplar el repositorio a librerías
  // externas y para mantener un comportamiento equivalente al de la BD
  // (sin compartir referencias con el almacén). Las fechas también se
  // reconstruyen porque Date es un objeto mutable.
  private clone(task: Task): Task {
    return new Task({
      id: task.id,
      title: task.title,
      description: task.description,
      status: task.status,
      priority: task.priority,
      dueDate: task.dueDate ? new Date(task.dueDate) : null,
      subtasks: task.subtasks.map(
        (s) =>
          new Subtask({
            id: s.id,
            title: s.title,
            completed: s.completed,
          }),
      ),
      createdAt: new Date(task.createdAt),
      updatedAt: new Date(task.updatedAt),
    });
  }
}
