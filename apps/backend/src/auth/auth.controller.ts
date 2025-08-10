import { Controller, Post, UseGuards, Request, Body } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AuthService } from './auth.service';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('firebase')
  @UseGuards(AuthGuard('firebase'))
  @ApiOperation({ summary: 'Authenticate with Firebase token' })
  @ApiResponse({ status: 200, description: 'Successfully authenticated' })
  async firebaseAuth(@Request() req) {
    return this.authService.generateJwtToken(req.user);
  }

  @Post('refresh')
  @UseGuards(AuthGuard('jwt'))
  @ApiOperation({ summary: 'Refresh JWT token' })
  @ApiResponse({ status: 200, description: 'Token refreshed successfully' })
  async refresh(@Request() req) {
    return this.authService.generateJwtToken(req.user);
  }
}
