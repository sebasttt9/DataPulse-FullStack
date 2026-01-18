import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    Post,
    Put,
    Query,
    UploadedFile,
    UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';
import { RequestUser } from '../common/interfaces/request-with-user.interface';
import { CreateDatasetDto } from './dto/create-dataset.dto';
import { UpdateDatasetDto } from './dto/update-dataset.dto';
import { DatasetsService } from './datasets.service';

const MAX_FILE_SIZE = Number(process.env.FILE_MAX_SIZE ?? 5_242_880);

@Controller('datasets')
export class DatasetsController {
    constructor(private readonly datasetsService: DatasetsService) { }

    @Get()
    findAll(@CurrentUser() user: RequestUser, @Query() pagination: PaginationQueryDto) {
        return this.datasetsService.findAll(user.id, pagination);
    }

    @Get(':id')
    findOne(@CurrentUser() user: RequestUser, @Param('id') id: string) {
        return this.datasetsService.findOne(user.id, id);
    }

    @Post()
    create(@CurrentUser() user: RequestUser, @Body() dto: CreateDatasetDto) {
        return this.datasetsService.create(user.id, dto);
    }

    @Put(':id')
    update(@CurrentUser() user: RequestUser, @Param('id') id: string, @Body() dto: UpdateDatasetDto) {
        return this.datasetsService.update(user.id, id, dto);
    }

    @Delete(':id')
    remove(@CurrentUser() user: RequestUser, @Param('id') id: string) {
        return this.datasetsService.remove(user.id, id);
    }

    @UseInterceptors(
        FileInterceptor('file', {
            storage: memoryStorage(),
            limits: { fileSize: MAX_FILE_SIZE },
        }),
    )
    @Post(':id/upload')
    upload(
        @CurrentUser() user: RequestUser,
        @Param('id') id: string,
        @UploadedFile() file: Express.Multer.File,
    ) {
        return this.datasetsService.upload(user.id, id, file);
    }

    @Get(':id/preview')
    preview(@CurrentUser() user: RequestUser, @Param('id') id: string) {
        return this.datasetsService.getPreview(user.id, id);
    }
}
