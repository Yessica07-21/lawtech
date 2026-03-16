import { createParamDecorator, ExecutionContext } from '@nestjs/common';

/**
 * Interface para el usuario autenticado
 * Extraído del JWT payload y validado por JwtStrategy
 */
export interface CurrentUserData {
  id: string;
  email: string;
  name: string;
  role: string;
}

/**
 * Decorator para extraer el usuario autenticado del request
 *
 * @example
 * ```typescript
 * @Get('profile')
 * async getProfile(@CurrentUser() user: CurrentUserData) {
 *   return this.usersService.findOne(user.id);
 * }
 * ```
 *
 * @example
 * ```typescript
 * // Extraer solo el ID del usuario
 * @Get('my-cases')
 * async getMyCases(@CurrentUser('id') userId: string) {
 *   return this.casesService.findByUser(userId);
 * }
 * ```
 *
 * @param data - (Opcional) Propiedad específica a extraer del usuario
 * @returns El usuario completo o una propiedad específica
 */
export const CurrentUser = createParamDecorator(
  (data: keyof CurrentUserData | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const user = request.user;

    // Si se especificó una propiedad, retornar solo esa
    if (data) {
      return user?.[data];
    }

    // Si no, retornar el usuario completo
    return user;
  },
);
