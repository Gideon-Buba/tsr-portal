import { Body, Controller, Delete, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { InitiativesService } from './initiatives.service';
import { CreateInitiativeEntryDto } from './dto/create-initiative-entry.dto';
import { CreateMilestoneDto } from './dto/create-milestone.dto';
import { CreateRiskDto } from './dto/create-risk.dto';

@ApiTags('content/initiatives')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('reports/:reportId/initiatives')
export class InitiativesController {
  constructor(private readonly initiativesService: InitiativesService) {}

  @Get()
  getEntries(@Param('reportId') reportId: string) {
    return this.initiativesService.getEntries(reportId);
  }

  @Post()
  createEntry(@Param('reportId') reportId: string, @Body() dto: CreateInitiativeEntryDto) {
    return this.initiativesService.createEntry(reportId, dto);
  }

  @Delete('entries/:entryId')
  deleteEntry(@Param('entryId') entryId: string) {
    return this.initiativesService.deleteEntry(entryId);
  }

  @Post('entries/:entryId/milestones')
  createMilestone(@Param('entryId') entryId: string, @Body() dto: CreateMilestoneDto) {
    return this.initiativesService.createMilestone(entryId, dto);
  }

  @Post('entries/:entryId/risks')
  createRisk(@Param('entryId') entryId: string, @Body() dto: CreateRiskDto) {
    return this.initiativesService.createRisk(entryId, dto);
  }
}
