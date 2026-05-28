/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📄 ARCHIVO: tasks.tokens.ts
 * 🎯 RESPONSABILIDAD: Tokens de inyección de dependencias (DI) usados por el
 *                     contenedor de Nest.
 *
 * 📘 QUÉ APLICA DE HEXAGONAL AQUÍ — sin esto, no hay puerto inyectable:
 *   - NestJS necesita un "token" (clave única) para resolver cada dependencia
 *     inyectada. Cuando se inyecta una CLASE, Nest usa la clase misma como
 *     token. Cuando se quiere inyectar una INTERFAZ (TaskRepositoryPort,
 *     por ejemplo), TypeScript la BORRA en tiempo de compilación y no queda
 *     nada que el contenedor pueda usar como clave.
 *   - La solución estándar es definir un Symbol único y usarlo con
 *     @Inject(TOKEN) en los constructores.
 *
 * 🔑 POR QUÉ Symbol Y NO STRING:
 *   - Único por definición: dos `Symbol('TASK_REPOSITORY')` son distintos
 *     entre sí, lo que elimina cualquier colisión accidental con otros
 *     módulos.
 *   - Más explícito que un string mágico: el lector ve "esto es un token de
 *     DI" en lugar de un literal suelto.
 *
 * 💡 ESTE PATRÓN ES EL QUE HACE POSIBLE EL WIRING PUERTO ↔ ADAPTADOR:
 *   - tasks.module.ts hace `provide: TASK_REPOSITORY, useClass: <adaptador>`.
 *   - Los use cases hacen `@Inject(TASK_REPOSITORY) repo: TaskRepositoryPort`.
 *   - Sin un token concreto, no se podría inyectar la ABSTRACCIÓN; solo
 *     clases concretas. Y eso rompería toda la arquitectura hexagonal.
 * ═══════════════════════════════════════════════════════════════════════════
 */

export const TASK_REPOSITORY = Symbol('TASK_REPOSITORY');
