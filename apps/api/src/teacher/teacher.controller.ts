import { Body, Controller, Delete, Get, Param, Post, Res, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { CurrentUser, type JwtPayload } from '../auth/decorators/current-user.decorator';
import { TeacherGuard } from '../auth/guards/teacher.guard';
import { AddStudentDto } from './dto/add-student.dto';
import { AssignDto } from './dto/assign.dto';
import { CreateClassDto } from './dto/create-class.dto';
import { SyncHintDto } from './dto/sync-hint.dto';
import { SyncProgressDto } from './dto/sync-progress.dto';
import { SyncStartDto } from './dto/sync-start.dto';
import { TeacherService } from './teacher.service';

@ApiTags('teacher')
@ApiBearerAuth()
@UseGuards(TeacherGuard)
@Controller('teacher')
export class TeacherController {
  constructor(private readonly teacherService: TeacherService) {}

  @Post('classes')
  @ApiOperation({ summary: 'Creer une classe' })
  createClass(@CurrentUser() user: JwtPayload, @Body() dto: CreateClassDto) {
    return this.teacherService.createClass(user.sub, dto);
  }

  @Get('classes')
  @ApiOperation({ summary: 'Lister les classes enseignant' })
  getClasses(@CurrentUser() user: JwtPayload) {
    return this.teacherService.getClasses(user.sub);
  }

  @Get('classes/:id')
  @ApiOperation({ summary: 'Detail classe' })
  getClass(@CurrentUser() user: JwtPayload, @Param('id') classId: string) {
    return this.teacherService.getClassById(user.sub, classId);
  }

  @Post('classes/:id/students')
  @ApiOperation({ summary: 'Ajouter un eleve a une classe' })
  addStudent(
    @CurrentUser() user: JwtPayload,
    @Param('id') classId: string,
    @Body() dto: AddStudentDto,
  ) {
    return this.teacherService.addStudent(user.sub, classId, dto);
  }

  @Delete('classes/:id/students/:userId')
  @ApiOperation({ summary: 'Retirer un eleve de la classe' })
  removeStudent(
    @CurrentUser() user: JwtPayload,
    @Param('id') classId: string,
    @Param('userId') userId: string,
  ) {
    return this.teacherService.removeStudent(user.sub, classId, userId);
  }

  @Delete('classes/:id')
  @ApiOperation({ summary: 'Supprimer une classe' })
  deleteClass(@CurrentUser() user: JwtPayload, @Param('id') classId: string) {
    return this.teacherService.deleteClass(user.sub, classId);
  }

  @Get('classes/:id/dashboard')
  @ApiOperation({ summary: 'Dashboard de classe' })
  getDashboard(@CurrentUser() user: JwtPayload, @Param('id') classId: string) {
    return this.teacherService.getClassDashboard(user.sub, classId);
  }

  @Get('classes/:id/students')
  @ApiOperation({ summary: 'Progression detaillee des eleves' })
  getStudents(@CurrentUser() user: JwtPayload, @Param('id') classId: string) {
    return this.teacherService.getClassStudents(user.sub, classId);
  }

  @Get('classes/:id/alerts')
  @ApiOperation({ summary: 'Alertes eleves bloques' })
  getAlerts(@CurrentUser() user: JwtPayload, @Param('id') classId: string) {
    return this.teacherService.getClassAlerts(user.sub, classId);
  }

  @Post('classes/:id/assign')
  @ApiOperation({ summary: 'Assigner une mission/defi' })
  assign(@CurrentUser() user: JwtPayload, @Param('id') classId: string, @Body() dto: AssignDto) {
    return this.teacherService.assign(user.sub, classId, dto);
  }

  @Get('classes/:id/assignments')
  @ApiOperation({ summary: 'Lister les assignations' })
  getAssignments(@CurrentUser() user: JwtPayload, @Param('id') classId: string) {
    return this.teacherService.getAssignments(user.sub, classId);
  }

  @Post('classes/:id/sync/start')
  @ApiOperation({ summary: 'Demarrer session synchronisee' })
  startSync(
    @CurrentUser() user: JwtPayload,
    @Param('id') classId: string,
    @Body() dto: SyncStartDto,
  ) {
    return this.teacherService.startSync(user.sub, classId, dto);
  }

  @Post('classes/:id/sync/stop')
  @ApiOperation({ summary: 'Arreter session synchronisee' })
  stopSync(@CurrentUser() user: JwtPayload, @Param('id') classId: string) {
    return this.teacherService.stopSync(user.sub, classId);
  }

  @Post('classes/:id/sync/progress')
  @ApiOperation({ summary: 'Mettre a jour la progression synchronisee' })
  reportProgress(
    @CurrentUser() user: JwtPayload,
    @Param('id') classId: string,
    @Body() dto: SyncProgressDto,
  ) {
    return this.teacherService.reportSyncProgress(user.sub, classId, dto.studentId, dto.progress);
  }

  @Post('classes/:id/sync/hint')
  @ApiOperation({ summary: 'Envoyer un indice synchronise' })
  sendHint(
    @CurrentUser() user: JwtPayload,
    @Param('id') classId: string,
    @Body() dto: SyncHintDto,
  ) {
    return this.teacherService.sendSyncHint(user.sub, classId, dto.message);
  }

  @Get('classes/:id/sync/status')
  @ApiOperation({ summary: 'Etat session synchronisee' })
  getSyncStatus(@CurrentUser() user: JwtPayload, @Param('id') classId: string) {
    return this.teacherService.getSyncStatus(user.sub, classId);
  }

  @Get('classes/:id/report')
  @ApiOperation({ summary: 'Rapport de seance classe' })
  getClassReport(@CurrentUser() user: JwtPayload, @Param('id') classId: string) {
    return this.teacherService.getClassReport(user.sub, classId);
  }

  @Get('students/:userId/report')
  @ApiOperation({ summary: 'Rapport individuel eleve' })
  getStudentReport(@CurrentUser() user: JwtPayload, @Param('userId') userId: string) {
    return this.teacherService.getStudentReport(user.sub, userId);
  }

  @Get('students/:userId/portfolio')
  @ApiOperation({ summary: 'Portfolio de competences eleve' })
  getStudentPortfolio(@CurrentUser() user: JwtPayload, @Param('userId') userId: string) {
    return this.teacherService.getStudentPortfolio(user.sub, userId);
  }

  @Get('classes/:id/export/pdf')
  @ApiOperation({ summary: 'Export PDF rapport classe' })
  @ApiResponse({ status: 200, description: 'PDF genere' })
  async exportClassPdf(
    @CurrentUser() user: JwtPayload,
    @Param('id') classId: string,
    @Res() res: Response,
  ) {
    const buffer = await this.teacherService.exportClassPdf(user.sub, classId);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="class-${classId}.pdf"`);
    res.send(buffer);
  }

  @Get('students/:userId/export/pdf')
  @ApiOperation({ summary: 'Export PDF portfolio eleve' })
  async exportStudentPdf(
    @CurrentUser() user: JwtPayload,
    @Param('userId') userId: string,
    @Res() res: Response,
  ) {
    const buffer = await this.teacherService.exportStudentPdf(user.sub, userId);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="student-${userId}.pdf"`);
    res.send(buffer);
  }
}
