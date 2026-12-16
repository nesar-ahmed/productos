import { Injectable } from '@nestjs/common';
import type { UserRole } from '@productos/domain';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity.js';

export interface CreateUserData {
  name: string;
  email: string;
  passwordHash: string;
  companyId: string;
  role?: UserRole;
}

export interface UpdateUserData {
  name?: string;
  passwordHash?: string;
  role?: UserRole;
  companyId?: string;
}

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findOne({
      where: { email: this.normalizeEmail(email) },
      relations: { company: true },
    });
  }

  findById(id: string): Promise<User | null> {
    return this.usersRepository.findOne({
      where: { id },
      relations: { company: true },
    });
  }

  async create(data: CreateUserData): Promise<User> {
    const user = this.usersRepository.create({
      name: data.name.trim(),
      email: this.normalizeEmail(data.email),
      passwordHash: data.passwordHash,
      role: data.role ?? 'member',
      companyId: data.companyId,
    });
    const savedUser = await this.usersRepository.save(user);
    const createdUser = await this.findById(savedUser.id);

    if (!createdUser) {
      throw new Error('Unable to load created user');
    }

    return createdUser;
  }

  async update(id: string, data: UpdateUserData): Promise<User> {
    const patch: Partial<User> = {};

    if (data.name !== undefined) {
      patch.name = data.name.trim();
    }
    if (data.passwordHash !== undefined) {
      patch.passwordHash = data.passwordHash;
    }
    if (data.role !== undefined) {
      patch.role = data.role;
    }
    if (data.companyId !== undefined) {
      patch.companyId = data.companyId;
    }

    if (Object.keys(patch).length > 0) {
      await this.usersRepository.update(id, patch);
    }

    const updatedUser = await this.findById(id);
    if (!updatedUser) {
      throw new Error('User not found after update');
    }

    return updatedUser;
  }

  private normalizeEmail(email: string): string {
    return email.trim().toLowerCase();
  }
}
