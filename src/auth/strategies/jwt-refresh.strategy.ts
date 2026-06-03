import { Injectable, ForbiddenException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class JwtRefreshStrategy extends PassportStrategy(Strategy, 'jwt-refresh') {
  constructor(
    configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('jwt.refreshSecret'),
      passReqToCallback: true,
    });
  }

  async validate(req: Request, payload: { sub: string; email: string; role: string }) {
    const rawToken = req.get('Authorization')?.replace('Bearer', '').trim();

    if (!rawToken) {
      throw new ForbiddenException('Refresh token not found');
    }

    const user = await this.prisma.user.findUnique({ where: { id: payload.sub } });

    if (!user?.refreshToken) {
      throw new ForbiddenException('Access denied - please log in again');
    }

    const tokenMatches = await bcrypt.compare(rawToken, user.refreshToken);

    if (!tokenMatches) {
      throw new ForbiddenException('Access denied - refresh token mismatch');
    }

    return { sub: user.id, email: user.email, role: user.role, refreshToken: rawToken };
  }
}
