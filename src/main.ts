/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📄 ARCHIVO: main.ts
 * 🎯 ROL: Bootstrap de la aplicación Nest.
 *
 * 📘 RESPONSABILIDADES:
 *   - Crear la app a partir del módulo raíz (AppModule).
 *   - Instalar el ValidationPipe global (valida todos los DTOs de entrada).
 *   - Registrar el DomainExceptionFilter global, que traduce los errores
 *     de DOMINIO a respuestas HTTP correctas (404, 409, 400, ...).
 *
 * 📘 QUÉ APLICA DE HEXAGONAL AQUÍ:
 *   - Este archivo es el "borde más externo" de la aplicación. Es el único
 *     lugar donde tiene sentido configurar elementos globales del
 *     transporte HTTP.
 *   - Las dos piezas que se instalan globalmente cumplen funciones
 *     simétricas en los bordes del hexágono:
 *
 *       ValidationPipe          → ENTRADA (valida lo que entra al borde).
 *       DomainExceptionFilter   → SALIDA (traduce errores del dominio al
 *                                 protocolo HTTP).
 *
 *   - Gracias a estos dos componentes, los use cases y el dominio NO
 *     escriben ni una línea de Nest ni de HTTP: la validación y el mapeo
 *     a códigos de estado ocurren en el borde.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { DomainExceptionFilter } from './tasks/infrastructure/http/filters/domain-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Validación de DTOs en el BORDE HTTP (no en el dominio):
  //   - whitelist:           descarta propiedades no declaradas en el DTO.
  //   - forbidNonWhitelisted: rechaza la request si llegan propiedades extra.
  //   - transform:           convierte el payload plano a una instancia del
  //                          DTO (para que los decoradores funcionen).
  // Esto evita que el cliente intente colar campos prohibidos (por ejemplo
  // `status` dentro de un PATCH).
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // 🔑 Filtro global: convierte errores de DOMINIO en respuestas HTTP.
  //    Es lo que permite a los use cases lanzar errores PUROS (sin
  //    acoplarse a Nest) y al adaptador HTTP traducirlos al protocolo.
  //    Sin este filter, los DomainError viajarían sin mapear y darían 500.
  app.useGlobalFilters(new DomainExceptionFilter());

  await app.listen(3000);
  // eslint-disable-next-line no-console
  console.log('🚀 clase-2-hexagonal-base escuchando en http://localhost:3000');
}

bootstrap();
