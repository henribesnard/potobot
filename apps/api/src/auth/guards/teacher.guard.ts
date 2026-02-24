import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { AuthGuard } from './auth.guard';
import type { JwtPayload } from '../decorators/current-user.decorator';
import type { Request } from 'express';

@Injectable()
export class TeacherGuard implements CanActivate {
  constructor(private readonly authGuard: AuthGuard) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    await this.authGuard.canActivate(context);

    const request = context.switchToHttp().getRequest<Request & { user: JwtPayload }>();
    if (request.user.role !== 'teacher') {
      throw new ForbiddenException('Acces reserve aux enseignants');
    }

    return true;
  }
}
