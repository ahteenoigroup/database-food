import {
  Body,
  Controller,
  Get,
  Headers,
  Post,
  UnauthorizedException,
} from '@nestjs/common';
import { AdminLoginDto, UserLoginDto } from './auth.dto';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('user/login')
  loginUser(@Body() dto: UserLoginDto) {
    return this.auth.loginUser(dto.phone);
  }

  @Post('admin/login')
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
