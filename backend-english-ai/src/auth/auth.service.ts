import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserService } from '../user/user.service';
import { RegisterDto, LoginDto } from './dto/auth.dto';

@Injectable()
export class AuthService {
  constructor(
    private userService: UserService,
    private jwtService: JwtService,
  ) {}

  async register(registerDto: RegisterDto) {
    try {
      console.log('🔐 Register attempt:', registerDto.email);
      const user = await this.userService.createUser(
        registerDto.email,
        registerDto.password,
        registerDto.name,
      );

      console.log('✅ User created:', user._id);
      const payload = { email: user.email, sub: user._id.toString(), name: user.name };
      const token = this.jwtService.sign(payload);
      console.log('🎫 Token generated:', token.substring(0, 20) + '...');
      
      return {
        access_token: token,
        user: {
          id: user._id.toString(),
          email: user.email,
          name: user.name,
        },
      };
    } catch (error) {
      console.error('❌ Register error:', error.message, error.stack);
      throw new UnauthorizedException(error.message);
    }
  }

  async login(loginDto: LoginDto) {
    console.log('🔐 Login attempt:', loginDto.email);
    const user = await this.userService.findByEmail(loginDto.email);
    if (!user) {
      console.error('❌ User not found:', loginDto.email);
      throw new UnauthorizedException('Invalid credentials');
    }

    console.log('✅ User found:', user._id);
    const isPasswordValid = await this.userService.validatePassword(
      user,
      loginDto.password,
    );
    if (!isPasswordValid) {
      console.error('❌ Invalid password for:', loginDto.email);
      throw new UnauthorizedException('Invalid credentials');
    }

    console.log('✅ Password valid');
    const payload = { email: user.email, sub: user._id.toString(), name: user.name };
    const token = this.jwtService.sign(payload);
    console.log('🎫 Token generated:', token.substring(0, 20) + '...');
    
    return {
      access_token: token,
      user: {
        id: user._id.toString(),
        email: user.email,
        name: user.name,
      },
    };
  }

  async validateUser(userId: string) {
    return this.userService.findById(userId);
  }
}
