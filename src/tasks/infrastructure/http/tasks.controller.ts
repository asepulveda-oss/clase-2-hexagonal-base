/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Infrastructure  →  http/  (🔌 ADAPTADOR PRIMARIO / Driving adapter)
 * 📄 ARCHIVO: tasks.controller.ts
 * 🎯 ROL: Adaptador de ENTRADA. Recibe peticiones HTTP del exterior y las
 *         traduce a invocaciones de USE CASES de la capa application.
 *
 * 📘 QUÉ APLICA DE HEXAGONAL AQUÍ:
 *   - Es el "borde primario" del hexágono: convierte el protocolo externo
 *     (HTTP/REST) en el vocabulario interno (use cases + entidades).
 *   - Sus responsabilidades son MUY LIMITADAS:
 *       1) Recibir parámetros y body (ya validados por el DTO + ValidationPipe).
 *       2) Transformar tipos primitivos de transporte a tipos de dominio
 *          (por ejemplo, string ISO → Date).
 *       3) Invocar UN use case y pasarle el resultado al TaskPresenter.
 *       4) Devolver el JSON formateado.
 *   - LO QUE NUNCA DEBE HACER:
 *       ❌ Contener reglas de negocio (validar transiciones, contar subtasks).
 *       ❌ Hablar con la base de datos.
 *       ❌ Construir entidades de dominio "a mano".
 *       ❌ Mapear errores a códigos HTTP (de eso se encarga el
 *          DomainExceptionFilter).
 *
 * 💡 POR QUÉ INYECTA USE CASES Y NO UN SERVICE:
 *   - En la Clase 1 había UN TasksService con TODOS los métodos mezclados:
 *     reglas + acceso a BD + HTTP. Era el "dios" del módulo.
 *   - Aquí cada operación es un use case independiente. El controller actúa
 *     como un router fino que delega: una request = un use case = una
 *     responsabilidad. Resulta muy fácil leer "esto qué hace": basta con
 *     abrir el use case correspondiente.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
} from '@nestjs/common';

import { CreateTaskUseCase } from '../../application/use-cases/create-task.use-case';
import { FindAllTasksUseCase } from '../../application/use-cases/find-all-tasks.use-case';
import { FindTaskByIdUseCase } from '../../application/use-cases/find-task-by-id.use-case';
import { UpdateTaskUseCase } from '../../application/use-cases/update-task.use-case';
import { CompleteTaskUseCase } from '../../application/use-cases/complete-task.use-case';
import { CancelTaskUseCase } from '../../application/use-cases/cancel-task.use-case';
import { DeleteTaskUseCase } from '../../application/use-cases/delete-task.use-case';
import { AddSubtaskUseCase } from '../../application/use-cases/add-subtask.use-case';
import { CompleteSubtaskUseCase } from '../../application/use-cases/complete-subtask.use-case';
import { DeleteSubtaskUseCase } from '../../application/use-cases/delete-subtask.use-case';

import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { AddSubtaskDto } from './dto/add-subtask.dto';
import { TaskPresenter } from './task.presenter';

@Controller('tasks')
export class TasksController {
  // El controller recibe TODOS los use cases que necesita. Nest los resuelve
  // por inyección de dependencias (ver tasks.module.ts). Aunque parezca un
  // constructor "largo", cada dependencia es explícita y fácil de mockear.
  constructor(
    private readonly createTask: CreateTaskUseCase,
    private readonly findAllTasks: FindAllTasksUseCase,
    private readonly findTaskById: FindTaskByIdUseCase,
    private readonly updateTask: UpdateTaskUseCase,
    private readonly completeTask: CompleteTaskUseCase,
    private readonly cancelTask: CancelTaskUseCase,
    private readonly deleteTask: DeleteTaskUseCase,
    private readonly addSubtask: AddSubtaskUseCase,
    private readonly completeSubtask: CompleteSubtaskUseCase,
    private readonly deleteSubtask: DeleteSubtaskUseCase,
  ) {}

  // ── Tareas ────────────────────────────────────────────────────────────

  @Post()
  async create(@Body() dto: CreateTaskDto) {
    // Conversión de transporte a dominio: la fecha viaja como string ISO
    // (validada por @IsDateString en el DTO) y al use case le llega un Date.
    const task = await this.createTask.execute({
      title: dto.title,
      description: dto.description,
      priority: dto.priority,
      dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
    });
    // El presenter es quien construye el JSON de respuesta. El controller
    // no decide el shape: solo invoca al traductor de salida.
    return TaskPresenter.toResponse(task);
  }

  @Get()
  async findAll() {
    const tasks = await this.findAllTasks.execute();
    return TaskPresenter.toResponseList(tasks);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    // Si la Task no existe, el use case lanza TaskNotFound (DomainError).
    // El controller NO atrapa el error: lo deja propagar para que el
    // DomainExceptionFilter lo traduzca a HTTP 404.
    const task = await this.findTaskById.execute(id);
    return TaskPresenter.toResponse(task);
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() dto: UpdateTaskDto) {
    const task = await this.updateTask.execute(id, {
      title: dto.title,
      description: dto.description,
      priority: dto.priority,
      dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
    });
    return TaskPresenter.toResponse(task);
  }

  // Endpoints de transición de estado: dedicados, NO entran por PATCH /:id.
  // Esto bloquea que el cliente cambie `status` por la puerta de atrás y
  // garantiza que toda transición pase por su use case correspondiente con
  // sus reglas (transición + invariante estrella).
  @Patch(':id/complete')
  async complete(@Param('id') id: string) {
    const task = await this.completeTask.execute(id);
    return TaskPresenter.toResponse(task);
  }

  @Patch(':id/cancel')
  async cancel(@Param('id') id: string) {
    const task = await this.cancelTask.execute(id);
    return TaskPresenter.toResponse(task);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT) // 204: éxito sin body
  async remove(@Param('id') id: string) {
    await this.deleteTask.execute(id);
  }

  // ── Subtareas ─────────────────────────────────────────────────────────

  @Post(':id/subtasks')
  async createSubtask(@Param('id') id: string, @Body() dto: AddSubtaskDto) {
    const task = await this.addSubtask.execute(id, { title: dto.title });
    return TaskPresenter.toResponse(task);
  }

  @Patch(':id/subtasks/:subtaskId/complete')
  async completeOneSubtask(
    @Param('id') id: string,
    @Param('subtaskId') subtaskId: string,
  ) {
    const task = await this.completeSubtask.execute(id, subtaskId);
    return TaskPresenter.toResponse(task);
  }

  @Delete(':id/subtasks/:subtaskId')
  async removeSubtask(
    @Param('id') id: string,
    @Param('subtaskId') subtaskId: string,
  ) {
    const task = await this.deleteSubtask.execute(id, subtaskId);
    return TaskPresenter.toResponse(task);
  }
}
