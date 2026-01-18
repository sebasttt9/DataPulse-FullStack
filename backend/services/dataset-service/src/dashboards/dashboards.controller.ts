import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';
import { RequestUser } from '../common/interfaces/request-with-user.interface';
import { DashboardsService } from './dashboards.service';
import { CreateDashboardDto } from './dto/create-dashboard.dto';
import { UpdateDashboardDto } from './dto/update-dashboard.dto';

@Controller('dashboards')
export class DashboardsController {
    constructor(private readonly dashboardsService: DashboardsService) { }

    @Get()
    findAll(@CurrentUser() user: RequestUser, @Query() pagination: PaginationQueryDto) {
        return this.dashboardsService.findAll(user.id, pagination);
    }

    @Get(':id')
    findOne(@CurrentUser() user: RequestUser, @Param('id') id: string) {
        return this.dashboardsService.findOne(user.id, id);
    }

    @Post()
    create(@CurrentUser() user: RequestUser, @Body() dto: CreateDashboardDto) {
        return this.dashboardsService.create(user.id, dto);
    }

    @Patch(':id')
    update(@CurrentUser() user: RequestUser, @Param('id') id: string, @Body() dto: UpdateDashboardDto) {
        return this.dashboardsService.update(user.id, id, dto);
    }

    @Delete(':id')
    remove(@CurrentUser() user: RequestUser, @Param('id') id: string) {
        return this.dashboardsService.remove(user.id, id);
    }
}
