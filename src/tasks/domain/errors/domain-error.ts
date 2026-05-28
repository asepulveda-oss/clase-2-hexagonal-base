/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Domain  →  errors/
 * 📄 ARCHIVO: domain-error.ts
 * 🎯 ROL: Clase base ABSTRACTA de todos los errores de dominio.
 *
 * 📘 QUÉ APLICA DE HEXAGONAL AQUÍ:
 *   - Los errores son parte del LENGUAJE del dominio. Cuando se rompe una
 *     regla de negocio, el dominio o el use case lanza un DomainError; NO
 *     lanza una HttpException de Nest ni un código de estado HTTP.
 *   - Esto mantiene el dominio AGNÓSTICO al transporte:
 *       ✅ El mismo error funciona en HTTP, gRPC, CLI y en los tests.
 *       ❌ NO se importa HttpStatus, BadRequestException, etc. aquí.
 *   - El ADAPTADOR de entrada (DomainExceptionFilter en http/filters/) es
 *     quien traduce DomainError a 400 / 404 / 409 según el tipo concreto.
 *
 * 💡 POR QUÉ ES ABSTRACT:
 *   - Para impedir que alguien escriba `throw new DomainError(...)` genérico.
 *     Siempre se debe elegir una subclase concreta y semántica
 *     (TaskNotFound, DueDateInPast, etc.).
 *   - El filter aprovecha esto con @Catch(DomainError) para capturar TODA la
 *     jerarquía con un único punto de mapeo.
 *
 * 🔧 EL DETALLE TÉCNICO DE `setPrototypeOf`:
 *   - Cuando TypeScript compila a ES2021/CommonJS y se extiende `Error`, la
 *     cadena de prototipos se rompe; eso provoca que `error instanceof
 *     TaskNotFound` pueda devolver false. Reescribir el prototipo restaura
 *     el comportamiento esperado y permite hacer instanceof en el filter.
 * ═══════════════════════════════════════════════════════════════════════════
 */

export abstract class DomainError extends Error {
  constructor(message: string) {
    super(message);
    // `new.target` apunta a la subclase concreta que se está instanciando
    // (TaskNotFound, DueDateInPast, etc.). Así `name` queda con el nombre
    // de la subclase y `instanceof` funciona correctamente.
    this.name = new.target.name;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}
