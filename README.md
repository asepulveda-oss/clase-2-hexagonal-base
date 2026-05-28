# Clase 2 — Arquitectura Hexagonal (la solución), estado BASE

> Taller de NestJS en **3 clases**. Esta es la **CLASE 2**.
> Mismo dominio To-Do que la Clase 1, pero **refactorizado a arquitectura
> hexagonal**: 3 capas + puertos y adaptadores. Todavía SIN DDD táctico
> (eso llega en la Clase 3).

---

## Las 3 clases del taller

| Clase | Título | Qué aporta |
| --- | --- | --- |
| Clase 1 | El dolor | Todo en un `TasksService`: reglas + persistencia + HTTP mezclados. |
| **Clase 2 (esta)** | **Arquitectura hexagonal (la solución), base** | **Capas domain/application/infrastructure, puertos y adaptadores, use cases, errores de dominio + ExceptionFilter. Dominio ANÉMICO.** |
| Clase 3 | DDD táctico | Value Objects, agregado rico, factory methods, Domain Events. |

---

## Filosofía hexagonal en una imagen

```
                    ┌──────────────────────────────────────────┐
   HTTP (entrada)   │                 DOMAIN                    │
   ──────────────▶  │   Task, Subtask (anémicos)               │
   TasksController  │   TaskRepositoryPort (PUERTO de salida)   │
   (adaptador       │   Errores de dominio                     │
    primario)       │                                          │
                    │              ▲                           │
                    │              │ usa el puerto             │
                    │       ┌──────┴───────┐                   │
                    │       │ APPLICATION  │                   │
                    │       │  Use Cases   │                   │
                    │       └──────┬───────┘                   │
                    └──────────────┼───────────────────────────┘
                                   │ implementa el puerto
                    ┌──────────────▼───────────────────────────┐
                    │            INFRASTRUCTURE                 │
                    │  TypeOrmTaskRepository  (adaptador BD)    │
                    │  InMemoryTaskRepository (adaptador test)  │
                    │  Mapper, orm-entities, DTOs, Filter       │
                    └──────────────────────────────────────────┘
```

El **dominio** es el centro del hexágono. Define **PUERTOS** (interfaces) y la
infraestructura provee **ADAPTADORES** (implementaciones). Los **use cases**
orquestan el comportamiento usando solo los puertos.

---

## La regla de oro: dirección de las dependencias

**Todo apunta HACIA ADENTRO. El dominio no depende de nadie.**

- `domain/` → no importa NADA de `@nestjs/*`, `typeorm` ni `class-validator`.
- `application/` → depende solo del `domain/` (entidades, puertos, errores).
- `infrastructure/` → depende de `application/` y `domain/`, e implementa los
  puertos.

> Si alguna vez ves un `import` de `typeorm` o `@nestjs/typeorm` dentro de
> `domain/` o de un use case, **algo está mal**.

---

## Cómo navegar las 3 capas

```
src/
└── tasks/
    ├── domain/                                  # 🟢 EL CENTRO (sin frameworks)
    │   ├── task.entity.ts                       # Entidad ANÉMICA (datos + isOverdue derivado)
    │   ├── subtask.entity.ts                    # Subtarea ANÉMICA
    │   ├── ports/
    │   │   └── task.repository.port.ts          # 🔑 PUERTO de salida (interfaz)
    │   └── errors/                              # Errores de dominio (DomainError + 6 concretos)
    │       ├── domain-error.ts
    │       ├── task-not-found.error.ts
    │       ├── subtask-not-found.error.ts
    │       ├── invalid-task-status-transition.error.ts
    │       ├── task-has-pending-subtasks.error.ts   # ⭐ invariante estrella
    │       ├── task-title-required.error.ts
    │       ├── due-date-in-past.error.ts
    │       └── index.ts                          # barrel
    ├── application/
    │   └── use-cases/                            # 10 use cases (uno por operación)
    │       ├── create-task.use-case.ts           # reglas: título, dueDate
    │       ├── find-all-tasks.use-case.ts
    │       ├── find-task-by-id.use-case.ts
    │       ├── update-task.use-case.ts           # reglas: título, dueDate (NO status)
    │       ├── complete-task.use-case.ts         # ⭐ transición + subtareas pendientes
    │       ├── cancel-task.use-case.ts           # transición
    │       ├── delete-task.use-case.ts
    │       ├── add-subtask.use-case.ts
    │       ├── complete-subtask.use-case.ts
    │       └── delete-subtask.use-case.ts
    ├── infrastructure/
    │   ├── persistence/
    │   │   ├── typeorm/
    │   │   │   ├── task.orm-entity.ts            # Entidad TypeORM (tabla tasks)  ≠ dominio
    │   │   │   ├── subtask.orm-entity.ts         # Entidad TypeORM (tabla subtasks)
    │   │   │   ├── task.mapper.ts                # 🔁 ORM ↔ Dominio
    │   │   │   └── typeorm-task.repository.ts    # 🔌 ADAPTADOR de salida (SQLite)
    │   │   └── in-memory/
    │   │       └── in-memory-task.repository.ts  # 🔌 ADAPTADOR de salida (memoria, tests)
    │   └── http/
    │       ├── tasks.controller.ts               # 🔌 ADAPTADOR de entrada (primario)
    │       ├── task.presenter.ts                 # Da forma al JSON (+ isOverdue)
    │       ├── dto/{create,update}-task.dto.ts
    │       ├── dto/add-subtask.dto.ts
    │       └── filters/domain-exception.filter.ts  # 🗺️ dominio → HTTP
    ├── tasks.tokens.ts                           # Symbol token para DI
    └── tasks.module.ts                           # 🔧 WIRING puerto ↔ adaptador
```

---

## Ejecución

```bash
npm install
npm run start:dev
# API en http://localhost:3000/tasks  (SQLite: clase-2-hexagonal.sqlite)
```

Tests (sin base de datos):

```bash
npm test
```

---

## Endpoints REST

| Método | URL | Use case |
| --- | --- | --- |
| POST   | `/tasks`                                    | CreateTask |
| GET    | `/tasks`                                    | FindAllTasks |
| GET    | `/tasks/:id`                                | FindTaskById |
| PATCH  | `/tasks/:id`                                | UpdateTask (`title?`, `description?`, `priority?`, `dueDate?` — **NO** `status`) |
| PATCH  | `/tasks/:id/complete`                       | CompleteTask |
| PATCH  | `/tasks/:id/cancel`                         | CancelTask |
| DELETE | `/tasks/:id`                                | DeleteTask |
| POST   | `/tasks/:id/subtasks`                       | AddSubtask |
| PATCH  | `/tasks/:id/subtasks/:subtaskId/complete`   | CompleteSubtask |
| DELETE | `/tasks/:id/subtasks/:subtaskId`            | DeleteSubtask |

Forma de la respuesta JSON:

```json
{
  "id": "uuid",
  "title": "Comprar pan",
  "description": null,
  "status": "pending",
  "priority": "medium",
  "dueDate": null,
  "isOverdue": false,
  "subtasks": [{ "id": "uuid", "title": "ir a la panadería", "completed": false }],
  "createdAt": "2026-05-22T10:00:00.000Z",
  "updatedAt": "2026-05-22T10:00:00.000Z"
}
```

### Reglas de negocio (en esta Clase 2 viven en los USE CASES)

1. **Transiciones**: `pending → {in_progress, completed, cancelled}`;
   `in_progress → {completed, cancelled}`; `completed` y `cancelled` son
   **terminales** → transición inválida lanza `InvalidTaskStatusTransition`.
2. ⭐ **Invariante estrella**: no se puede completar una Task con subtareas
   `completed: false` → `TaskHasPendingSubtasks`.
3. **Título** (Task y Subtask) no vacío → `TaskTitleRequired`.
4. **dueDate** no puede ser pasada al crear/reprogramar → `DueDateInPast`.
   `isOverdue = dueDate != null && dueDate < now && status ∉ {completed, cancelled}`.

---

## ⭐ El momento mágico

Hay dos cosas que esta arquitectura habilita y que en la Clase 1 eran
imposibles o dolorosísimas:

### 1) Tests del dominio SIN base de datos

Abrí `test/complete-task.use-case.spec.ts`. Probamos la invariante de
subtareas pendientes y la transición inválida instanciando el **adaptador real
in-memory** y `new CompleteTaskUseCase(repo)` — sin Nest, sin SQLite, sin
mockear TypeORM.

| Métrica | Clase 1 | Clase 2 (esta) |
| --- | --- | --- |
| Líneas de setup | ~30 | ~10 |
| Mocks de Jest (TypeORM) | sí | no |
| Necesita Nest TestingModule | sí | no |
| Lee como prosa | no | sí |

### 2) Cambiar TypeORM ↔ InMemory sin tocar la lógica

En `tasks.module.ts`:

```ts
{ provide: TASK_REPOSITORY, useClass: TypeOrmTaskRepository }   // SQLite
// cambialo por:
{ provide: TASK_REPOSITORY, useClass: InMemoryTaskRepository }  // memoria
```

Una sola línea. El dominio y los use cases **no se enteran**. Eso es la
**inversión de dependencias** (la "D" de SOLID) materializada por el puerto.

---

## Deuda intencional (se resuelve en la Clase 3)

Esta clase está **a propósito** en un estado intermedio:

- 🩹 **Dominio anémico**: `Task`/`Subtask` son datos sin comportamiento. Las
  reglas (transiciones, invariante estrella, título, fecha) viven en los
  **use cases**, no en la entidad.
- 🩹 **Sin Value Objects**: `status`, `priority`, `title` y `dueDate` son
  strings/primitivos sueltos.
- 🩹 **Sin agregado rico** y **sin Domain Events**.

➡️ En la **Clase 3** la `Task` se convierte en un **agregado rico** con
`Task.create()`, `task.complete()`, `task.addSubtask()`, etc.; `status`,
`priority`, `title` y `dueDate` pasan a ser **Value Objects** que protegen sus
invariantes; y aparecen los **Domain Events**. Las reglas que hoy están en los
use cases se mudarán al dominio.

---

## Para el alumno

1. Leé los **headers comentados** de cada archivo: dicen la CAPA, la
   RESPONSABILIDAD, LO QUE NUNCA DEBE HACER y POR QUÉ. Muchos contrastan con
   la Clase 1 ("en la Clase 1 esto vivía en el service") y adelantan la
   Clase 3 ("en la Clase 3 este string será un Value Object").
2. Seguí el flujo de `POST /tasks`: controller → DTO → use case → puerto →
   adaptador → mapper → BD, y de vuelta con el presenter.
3. Probá el momento mágico: corré el test y cambiá el `useClass` del módulo.
