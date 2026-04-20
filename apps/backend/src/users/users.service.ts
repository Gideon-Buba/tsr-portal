import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import * as argon2 from 'argon2';
import * as crypto from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { User, UserStatus } from '@prisma/client';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateUserDto, invitedById: string): Promise<User> {
    const existing = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (existing) throw new ConflictException('Email already in use');

    const rawToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = await argon2.hash(rawToken);
    const expiresAt = new Date(Date.now() + 72 * 60 * 60 * 1000);

    const user = await this.prisma.user.create({
      data: {
        full_name: dto.full_name,
        email: dto.email,
        role: dto.role,
        department_id: dto.department_id,
        unit_id: dto.unit_id,
        invite_token: hashedToken,
        invite_expires_at: expiresAt,
        status: UserStatus.INVITED,
      },
    });

    await this.prisma.invitation.create({
      data: { user_id: user.id, invited_by: invitedById },
    });

    // TODO: send invite email with rawToken

    return user;
  }

  async findAll(): Promise<User[]> {
    return this.prisma.user.findMany({
      include: { department: true, unit: true },
    });
  }

  async findOne(id: string): Promise<User> {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: { department: true, unit: true },
    });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async update(id: string, dto: UpdateUserDto): Promise<User> {
    await this.findOne(id);
    return this.prisma.user.update({ where: { id }, data: dto });
  }

  async deactivate(id: string): Promise<User> {
    await this.findOne(id);
    return this.prisma.user.update({
      where: { id },
      data: { status: UserStatus.DEACTIVATED },
    });
  }
}
