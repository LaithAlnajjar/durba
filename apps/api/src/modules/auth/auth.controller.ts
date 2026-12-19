import { createHash } from 'node:crypto';
import {
  type AccountSetup,
  accountSetupSchema,
  type LoginRequest,
  loginRequestSchema,
  type MeResponse,
  registerRequestSchema,
  SESSION_COOKIE,
} from '@lt/shared';
import {
  Body,
  ConflictException,
  Controller,
  ForbiddenException,
  Get,
  HttpCode,
  HttpException,
  HttpStatus,
  Inject,
  Logger,
  Post,
  Put,
  Req,
  Res,
  UnauthorizedException,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import type { CookieOptions, Request, Response } from 'express';
import { ENV, type Env } from '../../platform/config/env';
import { ZodPipe } from '../../platform/http/zod.pipe';
import { AuthService, type IssuedSession } from './auth.service';
import type { AuthenticatedRequest, AuthUser } from './auth.types';
import { CurrentUser } from './current-user.decorator';
import { LoginGuard } from './login-guard';
import { Public } from './public.decorator';

const registerBodyPipe = new ZodPipe(registerRequestSchema);

function hashEmail(email: string): string {
  return createHash('sha256').update(email.trim().toLowerCase()).digest('hex').slice(0, 16);
}

@Controller('auth')
export class AuthController {
  private readonly logger = new Logger(AuthController.name);

  constructor(
    private readonly auth: AuthService,
    private readonly loginGuard: LoginGuard,
    @Inject(ENV) private readonly env: Env,
  ) {}

  @Public()
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post('register')
  async register(
    @Body() rawBody: unknown,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<MeResponse> {
    if (!this.env.ALLOW_REGISTRATION) {
      throw new ForbiddenException('Registration is closed');
    }
    const body = registerBodyPipe.transform(rawBody);
    const session = await this.auth.register(body.email, body.password, req.get('user-agent'));
    if (!session) throw new ConflictException('This email already has an account');
    return this.signIn(res, session);
  }

  @Public()
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post('login')
  @HttpCode(200)
  async login(
    @Body(new ZodPipe(loginRequestSchema)) body: LoginRequest,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<MeResponse> {
    const decision = this.loginGuard.check(body.email);
    if (!decision.allowed) {
      res.setHeader('Retry-After', String(decision.retryAfterSeconds));
      this.logger.warn(
        JSON.stringify({
          event: 'auth.login_locked',
          emailHash: hashEmail(body.email),
          ip: req.ip,
          retryAfterSeconds: decision.retryAfterSeconds,
        }),
      );
      throw new HttpException(
        'Too many failed login attempts. Try again later.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    const session = await this.auth.login(body.email, body.password, req.get('user-agent'));
    if (!session) {
      this.loginGuard.recordFailure(body.email);
      this.logger.warn(
        JSON.stringify({
          event: 'auth.login_failed',
          emailHash: hashEmail(body.email),
          ip: req.ip,
        }),
      );
      throw new UnauthorizedException('Email or password is incorrect');
    }

    this.loginGuard.recordSuccess(body.email);
    return this.signIn(res, session);
  }

  @Post('logout')
  @HttpCode(204)
  async logout(
    @Req() req: AuthenticatedRequest,
    @Res({ passthrough: true }) res: Response,
  ): Promise<void> {
    await this.auth.logout(req.sessionId);
    res.clearCookie(SESSION_COOKIE, this.cookieOptions());
  }

  @Get('me')
  me(@CurrentUser() user: AuthUser): MeResponse {
    return user;
  }

  /** The modules you use, and whether setting up is done. Saved whole. */
  @Put('me/setup')
  saveSetup(
    @CurrentUser() user: AuthUser,
    @Body(new ZodPipe(accountSetupSchema)) setup: AccountSetup,
  ): Promise<MeResponse> {
    return this.auth.saveSetup(user.id, setup);
  }

  private signIn(res: Response, session: IssuedSession): AuthUser {
    res.cookie(SESSION_COOKIE, session.token, {
      ...this.cookieOptions(),
      expires: session.expiresAt,
    });
    return session.user;
  }

  private cookieOptions(): CookieOptions {
    return { httpOnly: true, sameSite: 'lax', secure: this.env.COOKIE_SECURE, path: '/' };
  }
}
