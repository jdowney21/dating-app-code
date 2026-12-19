import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  SetMetadata,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ConsentService } from './consent.service';
import { ConsentPurpose } from './consent.purposes';
import { AuthRequest } from '../common/middleware/current-user.middleware';

const CONSENT_KEY = 'requiresConsent';
export const RequiresConsent = (purpose: ConsentPurpose) =>
  SetMetadata(CONSENT_KEY, purpose);

@Injectable()
export class ConsentGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly consent: ConsentService,
  ) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const purpose = this.reflector.getAllAndOverride<
      ConsentPurpose | undefined
    >(CONSENT_KEY, [ctx.getHandler(), ctx.getClass()]);
    if (!purpose) return true;
    const req = ctx.switchToHttp().getRequest<AuthRequest>();
    if (await this.consent.has(req.userId, purpose)) return true;
    throw new ForbiddenException({ code: 'consent_required', purpose });
  }
}
