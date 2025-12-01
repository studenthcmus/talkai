import { Injectable, ExecutionContext } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers.authorization;
    console.log('[JwtAuthGuard] Checking auth for:', request.url);
    console.log('[JwtAuthGuard] Authorization header:', authHeader ? authHeader.substring(0, 30) + '...' : 'MISSING');
    return super.canActivate(context);
  }
  
  handleRequest(err, user, info, context) {
    if (err || !user) {
      console.error('[JwtAuthGuard] Auth failed:', err?.message || info?.message || 'No user');
    } else {
      console.log('[JwtAuthGuard] Auth success for user:', user.email);
    }
    return super.handleRequest(err, user, info, context);
  }
}
