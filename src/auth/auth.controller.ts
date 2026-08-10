import {
  Body,
  Controller,
  Get,
  Headers,
  Post,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { AdminLoginDto, UserLoginDto } from './auth.dto';
import { AuthService } from './auth.service';
import { Public } from './auth.decorators';
import { LoginRateLimitGuard } from './login-rate-limit.guard';

@Controller('auth')
@UseGuards(LoginRateLimitGuard)
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('user/login')
  @Public()
  loginUser(@Body() dto: UserLoginDto) {
    return this.auth.loginUser(dto.phone, dto.password);
  }

  @Post('admin/login')
  @Public()
  loginAdmin(@Body() dto: AdminLoginDto) {
    return this.auth.loginAdmin(dto.admin_key);
  }

  @Get('me')
  me(@Headers('authorization') authorization?: string) {
    if (!authorization?.startsWith('Bearer ')) {
      throw new UnauthorizedException('กรุณาส่ง Bearer access token');
    }
    return this.auth.verifyToken(authorization.slice(7));
  }
}
