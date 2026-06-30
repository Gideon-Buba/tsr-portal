import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';
import { PrismaService } from '../prisma/prisma.service';
import { Department, Unit, UserStatus } from '@prisma/client';
import { LoginDto } from './dto/login.dto';
import { AcceptInviteDto } from './dto/accept-invite.dto';
import { JwtPayload } from './strategies/jwt.strategy';

export interface MeResponse {
  id: string;
  full_name: string;
  email: string;
  role: string;
  department: Pick<Department, 'id' | 'name'> | null;
  unit: Pick<Unit, 'id' | 'name'> | null;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async login(dto: LoginDto): Promise<{ access_token: string }> {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (!user || user.status !== UserStatus.ACTIVE || !user.password_hash) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const valid = await argon2.verify(user.password_hash, dto.password);
    if (!valid) throw new UnauthorizedException('Invalid credentials');

    await this.prisma.user.update({
      where: { id: user.id },
      data: { last_login_at: new Date() },
    });

    const payload: JwtPayload = { sub: user.id, email: user.email, role: user.role };
    return { access_token: this.jwt.sign(payload) };
  }

  async acceptInvite(dto: AcceptInviteDto): Promise<{ access_token: string }> {
    const candidates = await this.prisma.user.findMany({
      where: { status: UserStatus.INVITED, invite_token: { not: null } },
    });

    let matchedUser: (typeof candidates)[number] | null = null;
    for (const candidate of candidates) {
      if (!candidate.invite_token) continue;
      const matches = await argon2.verify(candidate.invite_token, dto.token);
      if (matches) { matchedUser = candidate; break; }
    }

    if (!matchedUser || !matchedUser.invite_expires_at) {
      throw new NotFoundException('Invalid or expired invite token');
    }

    const expiresAt = matchedUser.invite_expires_at;
    if (expiresAt < new Date()) throw new BadRequestException('Invite token expired');

    const password_hash = await argon2.hash(dto.password);
    const updated = await this.prisma.user.update({
      where: { id: matchedUser.id },
      data: {
        password_hash,
        status: UserStatus.ACTIVE,
        invite_token: null,
        invite_expires_at: null,
      },
    });

    await this.prisma.invitation.update({
      where: { user_id: matchedUser.id },
      data: { accepted_at: new Date() },
    });

    const payload: JwtPayload = { sub: updated.id, email: updated.email, role: updated.role };
    return { access_token: this.jwt.sign(payload) };
  }

  async getMe(userId: string): Promise<MeResponse> {
    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      include: { department: true, unit: true },
    });
    return {
      id: user.id,
      full_name: user.full_name,
      email: user.email,
      role: user.role,
      department: user.department ? { id: user.department.id, name: user.department.name } : null,
      unit: user.unit ? { id: user.unit.id, name: user.unit.name } : null,
    };
  }
}
