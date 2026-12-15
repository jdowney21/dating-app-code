import { Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';
import { UpdateUserDto } from './dto/update-user.dto';

const SEED_USERS = [
  {
    id: '00000000-0000-0000-0000-000000000001',
    name: 'Jessie',
    bio: 'Loves hiking and tacos 🌮',
    isPremium: true,
    intent: 'serious',
    gender: 'woman',
    genderPreference: 'men',
    city: 'Denver',
    civilityScore: 100,
  },
  {
    id: '00000000-0000-0000-0000-000000000002',
    name: 'Jordan',
    bio: 'Coffee nerd ☕️ | Bookworm 📚',
    isPremium: false,
    intent: 'casual',
    gender: 'man',
    genderPreference: 'women',
    city: 'Denver',
    civilityScore: 95,
  },
];

@Injectable()
export class UsersService implements OnModuleInit {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  async onModuleInit() {
    const count = await this.userRepo.count();
    if (count === 0) {
      await this.userRepo.save(SEED_USERS);
    }
  }

  async getMe(userId: string): Promise<User> {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async getProfile(targetId: string): Promise<Partial<User>> {
    const user = await this.userRepo.findOne({ where: { id: targetId } });
    if (!user) throw new NotFoundException('User not found');
    // Return public fields only
    const { isPremium, civilityScore, ...profile } = user;
    return profile;
  }

  async updateCivilityScore(userId: string, score: number): Promise<void> {
    await this.userRepo.update(userId, { civilityScore: score });
  }

  async updateMe(userId: string, dto: UpdateUserDto): Promise<User> {
    await this.userRepo.update(userId, {
      ...dto,
      dateOfBirth: dto.dateOfBirth ? new Date(dto.dateOfBirth) : undefined,
    });
    return this.getMe(userId);
  }
}
