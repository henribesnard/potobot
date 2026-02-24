import { Controller, Post, Body, HttpCode, HttpStatus, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { RefreshDto } from './dto/refresh.dto';
import { ParentConsentDto } from './dto/parent-consent.dto';
import { TeacherRegisterDto } from './dto/teacher-register.dto';
import { TeacherLoginDto } from './dto/teacher-login.dto';
import { AuthGuard } from './guards/auth.guard';
import { CurrentUser, type JwtPayload } from './decorators/current-user.decorator';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @Throttle({ default: { limit: 3, ttl: 3_600_000 } })
  @ApiOperation({ summary: "Inscription d'un nouvel utilisateur" })
  @ApiResponse({ status: 201, description: 'Utilisateur cree avec succes' })
  @ApiResponse({ status: 409, description: "Nom d'utilisateur deja pris" })
  async register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post('login')
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Connexion d'un utilisateur existant" })
  @ApiResponse({ status: 200, description: 'Connexion reussie' })
  @ApiResponse({ status: 404, description: 'Utilisateur non trouve' })
  async login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @Post('refresh')
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Renouvellement du token' })
  @ApiResponse({ status: 200, description: 'Token renouvele' })
  @ApiResponse({ status: 401, description: 'Refresh token invalide' })
  async refresh(@Body() dto: RefreshDto) {
    return this.authService.refresh(dto.refreshToken);
  }

  @Post('logout-all')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Revocation globale des sessions' })
  @ApiResponse({ status: 200, description: 'Toutes les sessions ont ete revoquees' })
  async logoutAll(@CurrentUser() user: JwtPayload) {
    return this.authService.logoutAll(user);
  }

  @Post('parent-consent')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Enregistrement du consentement parental' })
  @ApiResponse({ status: 200, description: 'Consentement enregistre' })
  async parentConsent(@Body() dto: ParentConsentDto) {
    return this.authService.parentConsent(dto.userId, dto.consentToken);
  }

  @Post('teacher/register')
  @ApiOperation({ summary: "Inscription d'un enseignant" })
  @ApiResponse({ status: 201, description: 'Compte enseignant cree' })
  @ApiResponse({ status: 400, description: 'Code ecole invalide' })
  async registerTeacher(@Body() dto: TeacherRegisterDto) {
    return this.authService.registerTeacher(dto);
  }

  @Post('teacher/login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Connexion enseignant' })
  @ApiResponse({ status: 200, description: 'Connexion enseignant reussie' })
  async loginTeacher(@Body() dto: TeacherLoginDto) {
    return this.authService.loginTeacher(dto);
  }
}
