import { SetMetadata } from '@nestjs/common';

/**
 * Clave para identificar endpoints públicos en la metadata
 */
export const IS_PUBLIC_KEY = 'isPublic';

/**
 * Decorator para marcar endpoints como públicos (sin autenticación requerida)
 *
 * @example
 * ```typescript
 * @Public()
 * @Post('login')
 * async login(@Body() loginDto: LoginDto) {
 *   return this.authService.login(loginDto);
 * }
 * ```
 *
 * @remarks
 * Este decorator se usa en conjunto con JwtAuthGuard global.
 * Los endpoints marcados con @Public() omiten la validación JWT.
 *
 * Casos de uso típicos:
 * - POST /auth/login
 * - POST /auth/register
 * - GET /health
 * - GET /docs (Swagger)
 */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
