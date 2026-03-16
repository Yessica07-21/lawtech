import {
  Injectable,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';

/**
 * Guard global para proteger endpoints con JWT
 * - Por defecto, todos los endpoints requieren autenticación
 * - Usa el decorator @Public() para marcar endpoints públicos
 * - Extrae el token del header: Authorization: Bearer <token>
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(private reflector: Reflector) {
    super();
  }

  /**
   * Determina si la ruta puede ser activada
   * - Verifica si tiene el decorator @Public()
   * - Si es público, permite el acceso
   * - Si no, valida el JWT token
   */
  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    // Verificar si el endpoint está marcado como público
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(), // Nivel de método
      context.getClass(),   // Nivel de clase
    ]);

    // Si es público, permitir acceso sin validación
    if (isPublic) {
      return true;
    }

    // Si no es público, validar JWT
    return super.canActivate(context);
  }

  /**
   * Maneja el resultado de la validación JWT
   * - Si hay error o no hay usuario, lanza UnauthorizedException
   * - Si es válido, retorna el usuario extraído del token
   */
  handleRequest(err: any, user: any, info: any) {
    // Si hay error en la validación o no hay usuario
    if (err || !user) {
      // Mensaje específico según el tipo de error
      const message = info?.message || 'Token inválido o expirado';

      throw new UnauthorizedException({
        statusCode: 401,
        message: message,
        error: 'Unauthorized',
      });
    }

    // Usuario válido, retornarlo para que esté disponible en req.user
    return user;
  }
}
