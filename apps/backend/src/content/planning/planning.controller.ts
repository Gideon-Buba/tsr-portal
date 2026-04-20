import { Body, Controller, Delete, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { PlanningService } from './planning.service';
import { CreatePlanningDeliverableDto } from './dto/create-planning-deliverable.dto';
import { CreateEventDto } from './dto/create-event.dto';

@ApiTags('content/planning')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('reports/:reportId/planning')
export class PlanningController {
  constructor(private readonly planningService: PlanningService) {}

  @Get('deliverables')
  getDeliverables(@Param('reportId') reportId: string) {
    return this.planningService.getDeliverables(reportId);
  }

  @Post('deliverables')
  createDeliverable(@Param('reportId') reportId: string, @Body() dto: CreatePlanningDeliverableDto) {
    return this.planningService.createDeliverable(reportId, dto);
  }

  @Delete('deliverables/:id')
  deleteDeliverable(@Param('id') id: string) {
    return this.planningService.deleteDeliverable(id);
  }

  @Get('events')
  getEvents(@Param('reportId') reportId: string) {
    return this.planningService.getEvents(reportId);
  }

  @Post('events')
  createEvent(@Param('reportId') reportId: string, @Body() dto: CreateEventDto) {
    return this.planningService.createEvent(reportId, dto);
  }

  @Delete('events/:id')
  deleteEvent(@Param('id') id: string) {
    return this.planningService.deleteEvent(id);
  }
}
