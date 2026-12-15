import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

const FALLBACK_USER_ID = '00000000-0000-0000-0000-000000000001';

export interface AuthRequest extends Request {
  userId: string;
}

@Injectable()
export class CurrentUserMiddleware implements NestMiddleware {
  use(req: AuthRequest, _res: Response, next: NextFunction) {
    // TODO: replace header read with JWT validation when auth is implemented
    req.userId = (req.headers['x-user-id'] as string) || FALLBACK_USER_ID;
    next();
  }
}
