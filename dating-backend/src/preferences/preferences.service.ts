import { BadRequestException, Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CompatibilityDimension } from './compatibility-dimension.entity';
import { RelationshipPreference } from './relationship-preference.entity';
import { COMPATIBILITY_DIMENSIONS } from './dimensions';
import { PreferenceItemDto } from './dto/update-preferences.dto';
import { ConsentService } from '../consent/consent.service';

@Injectable()
export class PreferencesService implements OnModuleInit {
  constructor(
    @InjectRepository(CompatibilityDimension)
    private readonly dimensions: Repository<CompatibilityDimension>,
    @InjectRepository(RelationshipPreference)
    private readonly prefs: Repository<RelationshipPreference>,
    private readonly consent: ConsentService,
  ) {}

  async onModuleInit() {
    await this.dimensions.save(
      COMPATIBILITY_DIMENSIONS.map((d, order) => ({ ...d, order })),
    );
    this.consent.onWithdraw('matching.personalization', (userId) =>
      this.deleteAllForUser(userId),
    );
  }

  listDimensions() {
    return this.dimensions.find({ order: { order: 'ASC' } });
  }

  forUser(userId: string) {
    return this.prefs.find({ where: { userId } });
  }

  async replace(userId: string, items: PreferenceItemDto[]) {
    for (const item of items) {
      const dim = COMPATIBILITY_DIMENSIONS.find(
        (d) => d.key === item.dimensionKey,
      );
      if (!dim)
        throw new BadRequestException(`Unknown dimension ${item.dimensionKey}`);
      if (!dim.options.some((o) => o.value === item.value)) {
        throw new BadRequestException(`Unknown value for ${item.dimensionKey}`);
      }
    }
    await this.prefs.delete({ userId });
    if (items.length)
      await this.prefs.insert(items.map((i) => ({ ...i, userId })));
    return this.forUser(userId);
  }

  deleteAllForUser(userId: string) {
    return this.prefs.delete({ userId }).then(() => undefined);
  }
}
