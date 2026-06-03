import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';

export class CreateAppointmentDto {
  @ApiProperty({ example: 'uuid-of-doctor', description: 'Doctor UUID' })
  @IsUUID()
  @IsNotEmpty()
  doctorId: string;

  @ApiProperty({
    example: '2026-06-15T10:00:00.000Z',
    description: 'ISO datetime for the appointment',
  })
  @IsDateString()
  @IsNotEmpty()
  appointmentDate: string;

  @ApiPropertyOptional({ example: 'Patient reports chest pain and shortness of breath' })
  @IsOptional()
  @IsString()
  notes?: string;
}
