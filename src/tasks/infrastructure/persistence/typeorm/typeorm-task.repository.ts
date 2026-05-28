/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Infrastructure  →  persistence/typeorm/
 * 📄 ARCHIVO: typeorm-task.repository.ts
 * 🎯 ROL: 🔌 ADAPTADOR DE SALIDA (Driven adapter) que IMPLEMENTA el puerto
 *         TaskRepositoryPort usando TypeORM + SQLite.
 *
 * 📘 QUÉ APLICA DE HEXAGONAL AQUÍ:
 *   - Esta clase es UNO de los varios posibles adaptadores del puerto. El
 *     otro es InMemoryTaskRepository. Pueden coexistir; tasks.module.ts
 *     decide cuál se usa en runtime.
 *   - El puerto exige métodos en términos de DOMINIO (Task, TaskStatus).
 *     Este adaptador traduce esas operaciones a llamadas concretas de
 *     TypeORM, con la ayuda de TaskMapper.
 *
 *       Adaptador = traductor entre dos lenguajes:
 *         "guárdame esta Task"  ↔  "INSERT INTO tasks / save(orm)"
 *
 * ⚠️ LO QUE NUNCA DEBE HACER:
 *   - Contener reglas de negocio. Solo traduce y persiste.
 *   - Exponer TaskOrmEntity hacia afuera. Hacia los use cases siempre
 *     devuelve Task (dominio).
 *
 * 💡 DETALLE: Por qué se RELEE en save():
 *   - TypeORM con cascade puede devolver una instancia incompleta de las
 *     subtasks tras el save. La relectura por findOne garantiza que el
 *     dominio reciba la Task con sus subtasks consistentes y completas.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Task, TaskStatus } from '../../../domain/task.entity';
import { TaskRepositoryPort } from '../../../domain/ports/task.repository.port';
import { TaskMapper } from './task.mapper';
import { TaskOrmEntity } from './task.orm-entity';

@Injectable()
// `implements TaskRepositoryPort` es la promesa al dominio: este adaptador
// cumple el contrato del puerto y puede ser inyectado donde se pida
// TaskRepositoryPort.
export class TypeOrmTaskRepository implements TaskRepositoryPort {
  constructor(
    // Se recibe el repositorio de TypeORM para la entidad ORM. Esto es
    // detalle INTERNO del adaptador; el dominio no lo ve.
    @InjectRepository(TaskOrmEntity)
    private readonly repo: Repository<TaskOrmEntity>,
  ) {}

  async save(task: Task): Promise<Task> {
    // 1) Dominio → ORM con el mapper.
    const orm = TaskMapper.toOrm(task);
    // 2) Persistir (insert o update gracias a la PK).
    const saved = await this.repo.save(orm);
    // 3) Releer para garantizar consistencia (ver explicación arriba).
    const reloaded = await this.repo.findOne({ where: { id: saved.id } });
    // 4) ORM → Dominio. El use case recibe una Task, nada más.
    return TaskMapper.toDomain(reloaded ?? saved);
  }

  async findAll(): Promise<Task[]> {
    const list = await this.repo.find({ order: { createdAt: 'DESC' } });
    return list.map((orm) => TaskMapper.toDomain(orm));
  }

  async findById(id: string): Promise<Task | null> {
    const orm = await this.repo.findOne({ where: { id } });
    // Convención del puerto: null cuando no existe.
    return orm ? TaskMapper.toDomain(orm) : null;
  }

  async findByStatus(status: TaskStatus): Promise<Task[]> {
    const list = await this.repo.find({
      where: { status },
      order: { createdAt: 'DESC' },
    });
    return list.map((orm) => TaskMapper.toDomain(orm));
  }

  async delete(id: string): Promise<void> {
    // onDelete: CASCADE en la relación borra también las subtareas.
    await this.repo.delete({ id });
  }
}
