import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  ParseUUIDPipe,
  UseGuards,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiResponse,
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { AppointmentsService } from './appointments.service';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { UpdateAppointmentDto } from './dto/update-appointment.dto';
import { FilterAppointmentDto } from './dto/filter-appointment.dto';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { RolesGuard } from '../guards/roles.guard';
import { Roles } from '../decorators/roles.decorator';
import { CurrentUser, JwtPayload } from '../decorators/current-user.decorator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsUUID } from 'class-validator';

class AdminCreateAppointmentDto extends CreateAppointmentDto {
  @ApiProperty({ example: 'uuid-of-patient', description: 'Patient UUID (required for admin)' })
  @IsUUID()
  patientId: string;
}

@ApiTags('Appointments')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('appointments')
export class AppointmentsController {
  constructor(private readonly appointmentsService: AppointmentsService) {}

  @Post()
  @Roles(Role.PATIENT)
  @ApiOperation({
    summary: '[PATIENT] Book an appointment',
    description: 'Patient books an appointment with a doctor. PatientId is inferred from the JWT.',
  })
  @ApiResponse({ status: 201, description: 'Appointment booked successfully' })
  @ApiResponse({ status: 400, description: 'Invalid date or time slot conflict' })
  @ApiResponse({ status: 404, description: 'Doctor not found' })
  create(@Body() dto: CreateAppointmentDto, @CurrentUser() user: JwtPayload) {
    return this.appointmentsService.create(dto, user.sub, user.role as Role);
  }

  @Post('admin')
  @Roles(Role.ADMIN)
  @ApiOperation({
    summary: '[ADMIN] Create appointment on behalf of a patient',
  })
  @ApiResponse({ status: 201, description: 'Appointment created successfully' })
  createByAdmin(@Body() dto: AdminCreateAppointmentDto) {
    return this.appointmentsService.createByAdmin(dto);
  }

  @Get('statistics')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: '[ADMIN] Get hospital statistics' })
  @ApiResponse({
    status: 200,
    description: 'Hospital statistics including appointment counts, doctors, patients, departments',
  })
  getStatistics() {
    return this.appointmentsService.getStatistics();
  }

  @Get()
  @ApiOperation({
    summary: 'Get appointments with filters',
    description:
      'ADMIN sees all; DOCTOR sees own; PATIENT sees own. Supports filtering by status, doctorId, patientId, date range.',
  })
  @ApiResponse({ status: 200, description: 'Paginated list of appointments' })
  findAll(@Query() filters: FilterAppointmentDto, @CurrentUser() user: JwtPayload) {
    return this.appointmentsService.findAll(filters, user.sub, user.role as Role);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get appointment by ID' })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiResponse({ status: 200, description: 'Appointment details' })
  @ApiResponse({ status: 403, description: 'Not authorized to view this appointment' })
  @ApiResponse({ status: 404, description: 'Appointment not found' })
  findOne(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() user: JwtPayload) {
    return this.appointmentsService.findOne(id, user.sub, user.role as Role);
  }

  @Patch(':id')
  @ApiOperation({
    summary: 'Update appointment',
    description:
      'ADMIN: full update. DOCTOR: update status and notes only. PATIENT: cancel only.',
  })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiResponse({ status: 200, description: 'Appointment updated successfully' })
  @ApiResponse({ status: 400, description: 'Cannot modify completed or cancelled appointment' })
  @ApiResponse({ status: 403, description: 'Not authorized to update this appointment' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateAppointmentDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.appointmentsService.update(id, dto, user.sub, user.role as Role);
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: '[ADMIN] Delete appointment' })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiResponse({ status: 200, description: 'Appointment deleted successfully' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.appointmentsService.remove(id);
  }
}
