import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { AuthenticatedUser } from '../auth/strategies/jwt.strategy';
import { UserRole } from '@prisma/client';
import { InitiativesService } from './initiatives.service';
import { CreateInitiativeDto } from './dto/create-initiative.dto';
import { UpdateInitiativeDto } from './dto/update-initiative.dto';
import { UpdateRagDto } from './dto/update-rag.dto';
import { UpdateProgressDto } from './dto/update-progress.dto';
import { CreateMilestoneDto } from './dto/create-milestone.dto';
import { UpdateMilestoneDto } from './dto/update-milestone.dto';
import { CreateRiskDto } from './dto/create-risk.dto';
import { UpdateRiskDto } from './dto/update-risk.dto';
import { CreatePilotDto } from './dto/create-pilot.dto';
import { UpdatePilotDto } from './dto/update-pilot.dto';
import { PostUpdateDto } from './dto/post-update.dto';
import { CreateHandoverDto } from './dto/create-handover.dto';

@ApiTags('initiatives')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('initiatives')
export class InitiativesController {
  constructor(private readonly service: InitiativesService) {}

  // ── Core CRUD ───────────────────────────────────────────────────────────────

  @Post()
  @Roles(UserRole.ADMIN, UserRole.GD, UserRole.DEPT_HEAD)
  create(@Body() dto: CreateInitiativeDto, @CurrentUser() user: AuthenticatedUser) {
    return this.service.create(dto, user);
  }

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Get('summary')
  getSummary() {
    return this.service.getSummary();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.GD, UserRole.DEPT_HEAD)
  update(
    @Param('id') id: string,
    @Body() dto: UpdateInitiativeDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.service.update(id, dto, user);
  }

  @Patch(':id/rag')
  @Roles(UserRole.ADMIN, UserRole.GD, UserRole.DEPT_HEAD)
  updateRag(
    @Param('id') id: string,
    @Body() dto: UpdateRagDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.service.updateRag(id, dto, user);
  }

  @Patch(':id/progress')
  @Roles(UserRole.ADMIN, UserRole.GD, UserRole.DEPT_HEAD)
  updateProgress(
    @Param('id') id: string,
    @Body() dto: UpdateProgressDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.service.updateProgress(id, dto, user);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(UserRole.ADMIN, UserRole.GD)
  remove(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.service.remove(id, user);
  }

  // ── Milestones ───────────────────────────────────────────────────────────────

  @Post(':id/milestones')
  addMilestone(@Param('id') id: string, @Body() dto: CreateMilestoneDto) {
    return this.service.addMilestone(id, dto);
  }

  @Patch('milestones/:milestoneId')
  updateMilestone(@Param('milestoneId') milestoneId: string, @Body() dto: UpdateMilestoneDto) {
    return this.service.updateMilestone(milestoneId, dto);
  }

  @Delete('milestones/:milestoneId')
  @HttpCode(HttpStatus.NO_CONTENT)
  removeMilestone(@Param('milestoneId') milestoneId: string) {
    return this.service.removeMilestone(milestoneId);
  }

  // ── Risks ────────────────────────────────────────────────────────────────────

  @Post(':id/risks')
  addRisk(
    @Param('id') id: string,
    @Body() dto: CreateRiskDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.service.addRisk(id, dto, user);
  }

  @Patch('risks/:riskId')
  updateRisk(@Param('riskId') riskId: string, @Body() dto: UpdateRiskDto) {
    return this.service.updateRisk(riskId, dto);
  }

  @Delete('risks/:riskId')
  @HttpCode(HttpStatus.NO_CONTENT)
  removeRisk(@Param('riskId') riskId: string) {
    return this.service.removeRisk(riskId);
  }

  // ── Pilots ───────────────────────────────────────────────────────────────────

  @Post(':id/pilots')
  addPilot(@Param('id') id: string, @Body() dto: CreatePilotDto) {
    return this.service.addPilot(id, dto);
  }

  @Patch('pilots/:pilotId')
  updatePilot(@Param('pilotId') pilotId: string, @Body() dto: UpdatePilotDto) {
    return this.service.updatePilot(pilotId, dto);
  }

  @Delete('pilots/:pilotId')
  @HttpCode(HttpStatus.NO_CONTENT)
  removePilot(@Param('pilotId') pilotId: string) {
    return this.service.removePilot(pilotId);
  }

  // ── Updates ──────────────────────────────────────────────────────────────────

  @Post(':id/updates')
  postUpdate(
    @Param('id') id: string,
    @Body() dto: PostUpdateDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.service.postUpdate(id, dto, user);
  }

  // ── Handover ─────────────────────────────────────────────────────────────────

  @Post(':id/handover')
  @Roles(UserRole.ADMIN, UserRole.GD, UserRole.DEPT_HEAD)
  createHandover(@Param('id') id: string, @Body() dto: CreateHandoverDto) {
    return this.service.createHandover(id, dto);
  }

  @Patch('handovers/:handoverId/sign-off')
  @Roles(UserRole.ADMIN, UserRole.GD)
  signOffHandover(
    @Param('handoverId') handoverId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.service.signOffHandover(handoverId, user);
  }
}
