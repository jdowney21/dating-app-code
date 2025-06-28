import { Injectable } from '@nestjs/common';

@Injectable()
export class MatchesService {
  private matches = [
    { id: 1, name: 'Jessie', bio: 'Loves hiking and tacos 🌮' },
    { id: 2, name: 'Jordan', bio: 'Coffee nerd ☕️ | Bookworm 📚' },
  ];

  findAll() {
    return this.matches;
  }
}
