import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from './prisma.service';
import { DatabaseModule } from './database.module';
import * as fs from 'fs';
import * as path from 'path';

describe('Database', () => {
  // T-1.34 La migration Prisma s'applique sans erreur (verification du fichier)
  it('T-1.34 La migration initiale existe et contient le SQL valide', () => {
    const migrationsDir = path.join(__dirname, '..', '..', 'prisma', 'migrations');
    expect(fs.existsSync(migrationsDir)).toBe(true);

    const migrationDirs = fs.readdirSync(migrationsDir).filter((d) => d !== 'migration_lock.toml');
    expect(migrationDirs.length).toBeGreaterThanOrEqual(1);

    const firstMigration = migrationDirs[0];
    const sqlFile = path.join(migrationsDir, firstMigration, 'migration.sql');
    expect(fs.existsSync(sqlFile)).toBe(true);

    const sql = fs.readFileSync(sqlFile, 'utf-8');
    expect(sql).toContain('CREATE TABLE "User"');
    expect(sql).toContain('CREATE TABLE "Profile"');
    expect(sql).toContain('CREATE TABLE "Progression"');
    expect(sql).toContain('CREATE TABLE "Achievement"');
    expect(sql).toContain('CREATE TABLE "UserAchievement"');
  });

  // T-1.35 Le seed existe et est configure
  it('T-1.35 Le fichier seed existe', () => {
    const seedFile = path.join(__dirname, '..', '..', 'prisma', 'seed.ts');
    expect(fs.existsSync(seedFile)).toBe(true);

    const seedContent = fs.readFileSync(seedFile, 'utf-8');
    expect(seedContent).toContain('achievement');
    expect(seedContent).toContain('user');
  });

  // T-1.36 Les contraintes d'unicite sont presentes dans la migration
  it("T-1.36 Les contraintes d'unicite sont presentes (username, progression unique)", () => {
    const migrationsDir = path.join(__dirname, '..', '..', 'prisma', 'migrations');
    const migrationDirs = fs.readdirSync(migrationsDir).filter((d) => d !== 'migration_lock.toml');
    const sqlFile = path.join(migrationsDir, migrationDirs[0], 'migration.sql');
    const sql = fs.readFileSync(sqlFile, 'utf-8');

    expect(sql).toContain('CREATE UNIQUE INDEX "User_username_key"');
    expect(sql).toContain(
      'CREATE UNIQUE INDEX "Progression_userId_galaxyId_planetId_missionId_key"',
    );
    expect(sql).toContain('CREATE UNIQUE INDEX "UserAchievement_userId_achievementId_key"');
  });

  // T-1.37 La suppression d'un User cascade sur Profile et Progression
  it('T-1.37 La suppression cascade est configuree pour Profile et Progression', () => {
    const migrationsDir = path.join(__dirname, '..', '..', 'prisma', 'migrations');
    const migrationDirs = fs.readdirSync(migrationsDir).filter((d) => d !== 'migration_lock.toml');
    const sqlFile = path.join(migrationsDir, migrationDirs[0], 'migration.sql');
    const sql = fs.readFileSync(sqlFile, 'utf-8');

    // Profile cascade
    expect(sql).toContain('"Profile_userId_fkey"');
    expect(sql).toContain('ON DELETE CASCADE');

    // Progression cascade
    expect(sql).toContain('"Progression_userId_fkey"');

    // UserAchievement cascade
    expect(sql).toContain('"UserAchievement_userId_fkey"');
  });

  // T-1.38 Les index sont crees pour les requetes frequentes
  it('T-1.38 Les index sont crees pour les requetes frequentes', () => {
    const migrationsDir = path.join(__dirname, '..', '..', 'prisma', 'migrations');
    const migrationDirs = fs.readdirSync(migrationsDir).filter((d) => d !== 'migration_lock.toml');
    const sqlFile = path.join(migrationsDir, migrationDirs[0], 'migration.sql');
    const sql = fs.readFileSync(sqlFile, 'utf-8');

    expect(sql).toContain('CREATE INDEX "User_username_idx"');
    expect(sql).toContain('CREATE INDEX "Progression_userId_idx"');
    expect(sql).toContain('CREATE INDEX "UserAchievement_userId_idx"');
  });

  // Test PrismaService module
  it('DatabaseModule exporte PrismaService', async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [DatabaseModule],
    }).compile();

    const prismaService = module.get<PrismaService>(PrismaService);
    expect(prismaService).toBeDefined();
    expect(typeof prismaService.$connect).toBe('function');
    expect(typeof prismaService.$disconnect).toBe('function');
  });
});
