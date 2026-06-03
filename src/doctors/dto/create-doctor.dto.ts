import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  MaxLength,
  Min,
  MinLength,
  Max,
} from 'class-validator';

export class CreateDoctorDto {
  @ApiProperty({ example: 'Dr. John Smith', description: 'Full name of the doctor' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  fullName: string;

  @ApiProperty({ example: 'dr.smith@hospital.com' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: 'Password123!', description: 'Min 8 chars with uppercase, lowercase, number, special char' })
  @IsString()
  @MinLength(8)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, {
    message: 'Password must include uppercase, lowercase, number, and special character (@$!%*?&)',
  })
  password: string;

  @ApiProperty({ example: 'uuid-of-department', description: 'Department UUID' })
  @IsUUID()
  departmentId: string;

  @ApiProperty({ example: 'Interventional Cardiology' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  specialization: string;

  @ApiProperty({ example: 10, description: 'Years of experience' })
  @IsInt()
  @Min(0)
  @Max(60)
  experience: number;

  @ApiProperty({ example: '+1-555-0101' })
  @IsString()
  @IsNotEmpty()
  phone: string;

  @ApiPropertyOptional({ example: 'https://example.com/doctor.jpg' })
  @IsOptional()
  @IsString()
  image?: string;
}
