import { Body, Controller, Delete, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { SingleWindowService } from './single-window.service';
import { CreateSwOperationalDto } from './dto/create-sw-operational.dto';
import { CreateSwIssueDto } from './dto/create-sw-issue.dto';

@ApiTags('content/single-window')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('reports/:reportId/single-window')
export class SingleWindowController {
  constructor(private readonly singleWindowService: SingleWindowService) {}

  @Get('operational')
  getOperationalEntries(@Param('reportId') reportId: string) {
    return this.singleWindowService.getOperationalEntries(reportId);
  }

  @Post('operational')
  createOperationalEntry(@Param('reportId') reportId: string, @Body() dto: CreateSwOperationalDto) {
    return this.singleWindowService.createOperationalEntry(reportId, dto);
  }

  @Delete('operational/:id')
  deleteOperationalEntry(@Param('id') id: string) {
    return this.singleWindowService.deleteOperationalEntry(id);
  }

  @Get('issues')
  getIssues(@Param('reportId') reportId: string) {
    return this.singleWindowService.getIssues(reportId);
  }

  @Post('issues')
  createIssue(@Param('reportId') reportId: string, @Body() dto: CreateSwIssueDto) {
    return this.singleWindowService.createIssue(reportId, dto);
  }

  @Delete('issues/:id')
  deleteIssue(@Param('id') id: string) {
    return this.singleWindowService.deleteIssue(id);
  }
}
