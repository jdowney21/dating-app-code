import { ValidationPipe } from '@nestjs/common';

/**
 * Strict validation for the new relationship-readiness controllers only.
 * Not applied globally: existing DTOs have no decorators and a global
 * whitelist would strip their bodies.
 */
export const StrictValidationPipe = new ValidationPipe({
  whitelist: true,
  forbidNonWhitelisted: true,
  transform: true,
});
