import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { AuthRequest } from '../middleware/current-user.middleware';

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): string => {
    const req = ctx.switchToHttp().getRequest<AuthRequest>();
    return req.userId;
  },
);
