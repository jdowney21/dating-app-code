import {
  CanActivate,
  ExecutionContext,
  Injectable,
  NotFoundException,
  SetMetadata,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { FeatureFlagsService } from './feature-flags.service';
import { FeatureFlagKey } from './feature-flag.registry';

const FLAG_KEY = 'requiresFeatureFlag';
export const RequiresFlag = (flag: FeatureFlagKey) =>
  SetMetadata(FLAG_KEY, flag);

/** Disabled features answer 404, as if the route did not exist. */
@Injectable()
export class FeatureFlagGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly flags: FeatureFlagsService,
  ) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const flag = this.reflector.getAllAndOverride<FeatureFlagKey | undefined>(
      FLAG_KEY,
      [ctx.getHandler(), ctx.getClass()],
    );
    if (!flag) return true;
    if (await this.flags.isEnabled(flag)) return true;
    throw new NotFoundException();
  }
}
