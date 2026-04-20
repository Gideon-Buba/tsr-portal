import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { OrgService } from './org.service';

@ApiTags('org')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('org')
export class OrgController {
  constructor(private readonly orgService: OrgService) {}

  @Get('group')
  getGroup() {
    return this.orgService.getGroup();
  }

  @Get('departments')
  getDepartments() {
    return this.orgService.getDepartments();
  }

  @Get('departments/:id')
  getDepartment(@Param('id') id: string) {
    return this.orgService.getDepartment(id);
  }

  @Get('units')
  getUnits() {
    return this.orgService.getUnits();
  }

  @Get('units/:id')
  getUnit(@Param('id') id: string) {
    return this.orgService.getUnit(id);
  }
}
