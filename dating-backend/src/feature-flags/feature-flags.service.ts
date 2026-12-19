import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FeatureFlag } from './feature-flag.entity';
import {
  FEATURE_FLAGS,
  FEATURE_FLAG_KEYS,
  FeatureFlagKey,
} from './feature-flag.registry';

/** Parses FEATURE_FLAGS="a,b,-c" → { a: true, b: true, c: false }. */
export function parseFlagOverrides(
  raw: string | undefined,
): Partial<Record<string, boolean>> {
  const out: Partial<Record<string, boolean>> = {};
  for (const part of (raw ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)) {
    if (part.startsWith('-')) out[part.slice(1)] = false;
    else out[part] = true;
  }
  return out;
}

@Injectable()
export class FeatureFlagsService implements OnModuleInit {
  constructor(
    @InjectRepository(FeatureFlag)
    private readonly repo: Repository<FeatureFlag>,
  ) {}

  /** Registers missing flags as disabled. Never flips an existing flag. */
  async onModuleInit() {
    const existing = new Set((await this.repo.find()).map((f) => f.key));
    const missing = FEATURE_FLAG_KEYS.filter((k) => !existing.has(k));
    if (missing.length) {
      await this.repo.insert(
        missing.map((key) => ({
          key,
          enabled: false,
          description: FEATURE_FLAGS[key],
        })),
      );
    }
  }

  async getAll(): Promise<Record<FeatureFlagKey, boolean>> {
    const rows = await this.repo.find();
    const overrides = parseFlagOverrides(process.env.FEATURE_FLAGS);
    const result = {} as Record<FeatureFlagKey, boolean>;
    for (const key of FEATURE_FLAG_KEYS) {
      const row = rows.find((r) => r.key === key);
      result[key] = overrides[key] ?? row?.enabled ?? false;
    }
    return result;
  }

  async isEnabled(key: FeatureFlagKey): Promise<boolean> {
    return (await this.getAll())[key];
  }
}
