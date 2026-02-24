import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { curriculum, skillTree } from '@potobot/shared';
import { PrismaService } from '../database/prisma.service';
import { AddStudentDto } from './dto/add-student.dto';
import { AssignDto } from './dto/assign.dto';
import { CreateClassDto } from './dto/create-class.dto';
import { SyncStartDto } from './dto/sync-start.dto';

function isExpired(date: Date): boolean {
  return date.getTime() < Date.now();
}

function buildSimplePdf(title: string, bodyLines: string[]): Buffer {
  const escaped = [title, ...bodyLines].join(' | ').replace(/[()]/g, '');
  const stream = `BT /F1 12 Tf 72 720 Td (${escaped}) Tj ET`;
  const pdf = `%PDF-1.4
1 0 obj
<< /Type /Catalog /Pages 2 0 R >>
endobj
2 0 obj
<< /Type /Pages /Kids [3 0 R] /Count 1 >>
endobj
3 0 obj
<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>
endobj
4 0 obj
<< /Length ${stream.length} >>
stream
${stream}
endstream
endobj
5 0 obj
<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>
endobj
xref
0 6
0000000000 65535 f 
0000000010 00000 n 
0000000060 00000 n 
0000000117 00000 n 
0000000244 00000 n 
0000000330 00000 n 
trailer
<< /Size 6 /Root 1 0 R >>
startxref
390
%%EOF`;

  return Buffer.from(pdf, 'utf-8');
}

@Injectable()
export class TeacherService {
  private readonly syncProgressStore = new Map<string, Record<string, number>>();

  constructor(private readonly prisma: PrismaService) {}

  private async getTeacher(teacherId: string) {
    const teacher = await this.prisma.teacher.findUnique({
      where: { id: teacherId },
      include: { school: true },
    });
    if (!teacher) {
      throw new NotFoundException('Enseignant introuvable');
    }
    return teacher;
  }

  private async ensureClassOwnedByTeacher(classId: string, teacherId: string) {
    const classroom = await this.prisma.class.findUnique({
      where: { id: classId },
      include: {
        school: true,
        students: {
          include: {
            user: {
              include: {
                progressions: true,
              },
            },
          },
        },
        assignments: true,
        syncSession: true,
      },
    });
    if (!classroom) {
      throw new NotFoundException('Classe introuvable');
    }
    if (classroom.teacherId !== teacherId) {
      throw new ForbiddenException('Acces interdit a cette classe');
    }
    return classroom;
  }

  private ensureWritableLicense(licenseExpiry: Date) {
    if (isExpired(licenseExpiry)) {
      throw new ForbiddenException('Licence expiree: mode lecture seule');
    }
  }

  async createClass(teacherId: string, dto: CreateClassDto) {
    const teacher = await this.getTeacher(teacherId);
    this.ensureWritableLicense(teacher.school.licenseExpiry);

    if (teacher.school.licenseType === 'class') {
      const count = await this.prisma.class.count({
        where: { teacherId },
      });
      if (count >= teacher.school.maxClasses) {
        throw new BadRequestException('Nombre maximum de classes atteint pour la licence');
      }
    }

    return this.prisma.class.create({
      data: {
        schoolId: teacher.schoolId,
        teacherId,
        name: dto.name,
        gradeLevel: dto.gradeLevel,
      },
    });
  }

  async getClasses(teacherId: string) {
    const classes = await this.prisma.class.findMany({
      where: { teacherId },
      include: {
        students: true,
        assignments: true,
      },
      orderBy: { createdAt: 'asc' },
    });

    return classes.map((classroom) => ({
      ...classroom,
      studentCount: classroom.students.length,
      assignmentCount: classroom.assignments.length,
    }));
  }

  async getClassById(teacherId: string, classId: string) {
    return this.ensureClassOwnedByTeacher(classId, teacherId);
  }

  async addStudent(teacherId: string, classId: string, dto: AddStudentDto) {
    const classroom = await this.ensureClassOwnedByTeacher(classId, teacherId);
    this.ensureWritableLicense(classroom.school.licenseExpiry);

    if (classroom.school.licenseType === 'class' && classroom.students.length >= 35) {
      throw new BadRequestException('La licence classe est limitee a 35 eleves');
    }

    const student = await this.prisma.user.findUnique({
      where: { username: dto.username },
    });
    if (!student) {
      throw new NotFoundException('Eleve introuvable');
    }

    const existing = await this.prisma.studentClass.findFirst({
      where: { classId, userId: student.id },
    });
    if (existing) {
      throw new ConflictException('Cet eleve est deja dans la classe');
    }

    return this.prisma.studentClass.create({
      data: {
        classId,
        userId: student.id,
      },
      include: {
        user: true,
      },
    });
  }

  async removeStudent(teacherId: string, classId: string, userId: string) {
    await this.ensureClassOwnedByTeacher(classId, teacherId);
    const existing = await this.prisma.studentClass.findFirst({
      where: { classId, userId },
    });
    if (!existing) {
      throw new NotFoundException('Eleve non assigne a cette classe');
    }
    await this.prisma.studentClass.delete({
      where: { id: existing.id },
    });
    return { removed: true };
  }

  async deleteClass(teacherId: string, classId: string) {
    await this.ensureClassOwnedByTeacher(classId, teacherId);
    await this.prisma.class.delete({
      where: { id: classId },
    });
    return { deleted: true };
  }

  async getClassStudents(teacherId: string, classId: string) {
    const classroom = await this.ensureClassOwnedByTeacher(classId, teacherId);
    return classroom.students.map((studentClass) => {
      const completed = studentClass.user.progressions.filter(
        (progression) => progression.status === 'completed',
      );
      return {
        id: studentClass.user.id,
        username: studentClass.user.username,
        displayName: studentClass.user.displayName,
        level: studentClass.user.level,
        xp: studentClass.user.xp,
        completedMissions: completed.length,
      };
    });
  }

  async getClassDashboard(teacherId: string, classId: string) {
    const classroom = await this.ensureClassOwnedByTeacher(classId, teacherId);
    const students = classroom.students.map((entry) => entry.user);
    const totalStudents = students.length;
    const totalMissions = 40;

    const progressByGalaxy = [1, 2, 3].map((galaxyId) => {
      const totalGalaxyMissions = curriculum
        .find((galaxy) => galaxy.id === galaxyId)
        ?.planets.reduce((acc, planet) => acc + planet.missions.length, 0);
      const totalPossible = (totalGalaxyMissions ?? 0) * Math.max(totalStudents, 1);
      const completed = students.reduce(
        (acc, student) =>
          acc +
          student.progressions.filter(
            (progression) =>
              progression.galaxyId === galaxyId && progression.status === 'completed',
          ).length,
        0,
      );
      return {
        galaxyId,
        averageCompletion:
          totalPossible > 0 ? Math.round((completed / totalPossible) * 1000) / 10 : 0,
      };
    });

    const studentProgresses = students.map((student) => {
      const completed = student.progressions.filter(
        (progression) => progression.status === 'completed',
      ).length;
      return (completed / totalMissions) * 100;
    });

    const averageProgress =
      totalStudents > 0
        ? Math.round(
            (studentProgresses.reduce((sum, progress) => sum + progress, 0) / totalStudents) * 10,
          ) / 10
        : 0;
    const averageLevel =
      totalStudents > 0
        ? Math.round(
            (students.reduce((sum, student) => sum + student.level, 0) / totalStudents) * 10,
          ) / 10
        : 0;

    const studentsBlocked = students
      .filter((student) => {
        if (!student.lastPlayedAt) return true;
        return Date.now() - student.lastPlayedAt.getTime() > 14 * 24 * 60 * 60 * 1000;
      })
      .map((student) => student.id);

    const competenceDistribution = {
      low: studentProgresses.filter((progress) => progress < 30).length,
      medium: studentProgresses.filter((progress) => progress >= 30 && progress < 70).length,
      high: studentProgresses.filter((progress) => progress >= 70).length,
    };

    return {
      classId: classroom.id,
      totalStudents,
      averageProgress,
      averageLevel,
      studentsBlocked,
      progressByGalaxy,
      competenceDistribution,
    };
  }

  async getClassAlerts(teacherId: string, classId: string) {
    const classroom = await this.ensureClassOwnedByTeacher(classId, teacherId);
    return classroom.students
      .filter((entry) => {
        const user = entry.user;
        const completed = user.progressions.filter(
          (progression) => progression.status === 'completed',
        ).length;
        if (completed === 0) return true;
        if (!user.lastPlayedAt) return true;
        return Date.now() - user.lastPlayedAt.getTime() > 14 * 24 * 60 * 60 * 1000;
      })
      .map((entry) => ({
        userId: entry.user.id,
        reason: 'blocked',
      }));
  }

  async assign(teacherId: string, classId: string, dto: AssignDto) {
    const classroom = await this.ensureClassOwnedByTeacher(classId, teacherId);
    this.ensureWritableLicense(classroom.school.licenseExpiry);

    const assignment = await this.prisma.classAssignment.create({
      data: {
        classId,
        type: dto.type,
        galaxyId: dto.galaxyId,
        planetId: dto.planetId,
        missionId: dto.missionId,
        targetStudents: dto.targetStudents,
        deadline: dto.deadline ? new Date(dto.deadline) : null,
      },
    });

    const studentIds = dto.targetStudents.includes('all')
      ? classroom.students.map((entry) => entry.userId)
      : classroom.students
          .map((entry) => entry.userId)
          .filter((id) => dto.targetStudents.includes(id));

    return {
      ...assignment,
      notifiedStudents: studentIds,
    };
  }

  async getAssignments(teacherId: string, classId: string) {
    await this.ensureClassOwnedByTeacher(classId, teacherId);
    return this.prisma.classAssignment.findMany({
      where: { classId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async startSync(teacherId: string, classId: string, dto: SyncStartDto) {
    await this.ensureClassOwnedByTeacher(classId, teacherId);
    const now = new Date();
    const session = await this.prisma.classSyncSession.upsert({
      where: { classId },
      update: {
        isActive: true,
        startedAt: now,
        stoppedAt: null,
        lastActivityAt: now,
        currentGalaxyId: dto.galaxyId ?? null,
        currentPlanetId: dto.planetId ?? null,
        currentMissionId: dto.missionId ?? null,
      },
      create: {
        classId,
        isActive: true,
        startedAt: now,
        lastActivityAt: now,
        currentGalaxyId: dto.galaxyId ?? null,
        currentPlanetId: dto.planetId ?? null,
        currentMissionId: dto.missionId ?? null,
      },
    });

    return {
      ...session,
      event: 'mission:start',
    };
  }

  async stopSync(teacherId: string, classId: string) {
    await this.ensureClassOwnedByTeacher(classId, teacherId);
    const now = new Date();
    return this.prisma.classSyncSession.upsert({
      where: { classId },
      update: {
        isActive: false,
        stoppedAt: now,
        lastActivityAt: now,
      },
      create: {
        classId,
        isActive: false,
        stoppedAt: now,
        lastActivityAt: now,
      },
    });
  }

  async getSyncStatus(teacherId: string, classId: string) {
    await this.ensureClassOwnedByTeacher(classId, teacherId);
    const session = await this.prisma.classSyncSession.findUnique({
      where: { classId },
    });

    if (!session) {
      return {
        classId,
        isActive: false,
        wsChannel: `/ws/class/${classId}`,
        progress: this.syncProgressStore.get(classId) ?? {},
      };
    }

    if (session.isActive && session.lastActivityAt) {
      const inactiveForMs = Date.now() - session.lastActivityAt.getTime();
      if (inactiveForMs > 2 * 60 * 60 * 1000) {
        const stopped = await this.stopSync(teacherId, classId);
        return {
          ...stopped,
          wsChannel: `/ws/class/${classId}`,
          progress: this.syncProgressStore.get(classId) ?? {},
        };
      }
    }

    return {
      ...session,
      wsChannel: `/ws/class/${classId}`,
      progress: this.syncProgressStore.get(classId) ?? {},
    };
  }

  async reportSyncProgress(
    teacherId: string,
    classId: string,
    studentId: string,
    progress: number,
  ) {
    await this.ensureClassOwnedByTeacher(classId, teacherId);
    const previous = this.syncProgressStore.get(classId) ?? {};
    const next = {
      ...previous,
      [studentId]: progress,
    };
    this.syncProgressStore.set(classId, next);

    await this.prisma.classSyncSession.upsert({
      where: { classId },
      update: {
        lastActivityAt: new Date(),
      },
      create: {
        classId,
        isActive: true,
        lastActivityAt: new Date(),
      },
    });

    return {
      event: 'mission:progress',
      classId,
      progress: next,
    };
  }

  async sendSyncHint(teacherId: string, classId: string, message: string) {
    await this.ensureClassOwnedByTeacher(classId, teacherId);
    await this.prisma.classSyncSession.upsert({
      where: { classId },
      update: {
        lastActivityAt: new Date(),
      },
      create: {
        classId,
        isActive: true,
        lastActivityAt: new Date(),
      },
    });

    return {
      event: 'mission:hint',
      classId,
      message,
    };
  }

  async getClassReport(teacherId: string, classId: string) {
    const dashboard = await this.getClassDashboard(teacherId, classId);
    const assignments = await this.getAssignments(teacherId, classId);
    return {
      classId,
      generatedAt: new Date().toISOString(),
      dashboard,
      assignments,
      crcNMapping: this.getCrcnMapping(),
    };
  }

  async getStudentReport(teacherId: string, userId: string) {
    const enrollment = await this.prisma.studentClass.findFirst({
      where: {
        userId,
        class: {
          teacherId,
        },
      },
      include: {
        user: {
          include: {
            progressions: true,
          },
        },
        class: true,
      },
    });

    if (!enrollment) {
      throw new ForbiddenException('Eleve non associe a vos classes');
    }

    const completed = enrollment.user.progressions.filter(
      (progression) => progression.status === 'completed',
    );
    return {
      userId: enrollment.user.id,
      classId: enrollment.class.id,
      displayName: enrollment.user.displayName,
      level: enrollment.user.level,
      xp: enrollment.user.xp,
      completedMissions: completed.length,
      starsTotal: completed.reduce((sum, progression) => sum + progression.starsEarned, 0),
    };
  }

  async getStudentPortfolio(teacherId: string, userId: string) {
    const report = await this.getStudentReport(teacherId, userId);
    const completedSkills = report.completedMissions > 0 ? skillTree.map((node) => node.label) : [];

    return {
      ...report,
      skills: completedSkills,
      crcNMapping: this.getCrcnMapping(),
    };
  }

  async exportClassPdf(teacherId: string, classId: string): Promise<Buffer> {
    const report = await this.getClassReport(teacherId, classId);
    return buildSimplePdf('Rapport de classe', [
      `Classe: ${report.classId}`,
      `Eleves: ${report.dashboard.totalStudents}`,
      `Progression moyenne: ${report.dashboard.averageProgress}%`,
    ]);
  }

  async exportStudentPdf(teacherId: string, userId: string): Promise<Buffer> {
    const report = await this.getStudentReport(teacherId, userId);
    return buildSimplePdf('Portfolio eleve', [
      `Eleve: ${report.displayName}`,
      `Niveau: ${report.level}`,
      `Missions completes: ${report.completedMissions}`,
    ]);
  }

  private getCrcnMapping() {
    return {
      sequence: 'CRCN 1.1 - Developper des documents textuels',
      condition: 'CRCN 3.2 - Developper des documents multimedia',
      loop: 'CRCN 3.4 - Programmer',
      variable: 'CRCN 3.4 - Programmer',
      data: 'CRCN 2.4 - Gerer des donnees',
      recognition: 'CRCN 2.4 - Gerer des donnees',
      training: 'CRCN 3.4 - Programmer',
      reward: 'CRCN 4.2 - Proteger les donnees personnelles',
      strategy: 'CRCN 5.2 - Evoluer dans un environnement numerique',
      ethics: 'CRCN 4.1 - Securiser son environnement numerique',
    };
  }
}
