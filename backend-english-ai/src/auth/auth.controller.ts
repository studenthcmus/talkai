import { Controller, Post, Body, HttpCode, HttpStatus, Get, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto, LoginDto } from './dto/auth.dto';
import { JwtAuthGuard } from './jwt-auth.guard';
import { CurrentUser } from './current-user.decorator';
import { UserService } from '../user/user.service';

@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private userService: UserService,
  ) {}

  @Post('register')
  async register(@Body() registerDto: RegisterDto) {
    console.log('📥 POST /auth/register received:', registerDto);
    const result = await this.authService.register(registerDto);
    console.log('📤 Register response sent');
    return result;
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() loginDto: LoginDto) {
    console.log('📥 POST /auth/login received:', loginDto.email);
    const result = await this.authService.login(loginDto);
    console.log('📤 Login response sent');
    return result;
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async getProfile(@CurrentUser() user: any) {
    return this.userService.findById(user.userId);
  }

  @Get('debug/users')
  async getAllUsers() {
    return this.userService.getAllUsers();
  }
}
