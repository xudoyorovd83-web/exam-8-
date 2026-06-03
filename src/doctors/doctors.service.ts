import {
  Injectable,
  NotFoundException,
  ConflictException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { CreateDoctorDto } from './dto/create-doctor.dto';
import { UpdateDoctorDto } from './dto/update-doctor.dto';
import { PaginationDto } from '../common/dto/pagination.dto';

const DOCTOR_INCLUDE = {
  user: { select: { id: true, fullName: true, email: true, role: true, createdAt: true } },
  department: true,
};

@Injectable()
export class DoctorsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}

  async create(dto: CreateDoctorDto) {
    const existingUser = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (existingUser) {
      throw new ConflictException('Email is already registered');
    }

    const department = await this.prisma.department.findUnique({
      where: { id: dto.departmentId },
    });
    if (!department) {
      throw new NotFoundException(`Department with ID ${dto.departmentId} not found`);
    }

    const rounds = this.configService.get<number>('bcrypt.rounds', 10);
    const hashedPassword = await bcrypt.hash(dto.password, rounds);

    const user = await this.prisma.user.create({
      data: {
        fullName: dto.fullName,
        email: dto.email,
        password: hashedPassword,
        role: Role.DOCTOR,
        doctor: {
          create: {
            departmentId: dto.departmentId,
            specialization: dto.specialization,
            experience: dto.experience,
            phone: dto.phone,
            image: dto.image,
          },
        },
      },
      include: { doctor: { include: DOCTOR_INCLUDE } },
    });

    const { password, refreshToken, ...userInfo } = user;
    return { ...userInfo };
  }

  async findAll(pagination: PaginationDto, search?: string) {
    const where = search
      ? {
          OR: [
            { specialization: { contains: search, mode: 'insensitive' as const } },
            { user: { fullName: { contains: search, mode: 'insensitive' as const } } },
            { department: { name: { contains: search, mode: 'insensitive' as const } } },
          ],
        }
      : {};

    const [doctors, total] = await Promise.all([
      this.prisma.doctor.findMany({
        where,
        include: DOCTOR_INCLUDE,
        skip: pagination.skip,
        take: pagination.limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.doctor.count({ where }),
    ]);

    return {
      data: doctors,
      meta: {
        total,
        page: pagination.page,
        limit: pagination.limit,
        totalPages: Math.ceil(total / pagination.limit),
      },
    };
  }

  async findOne(id: string) {
    const doctor = await this.prisma.doctor.findUnique({
      where: { id },
      include: {
        ...DOCTOR_INCLUDE,
        appointments: {
          include: {
            patient: { include: { user: { select: { fullName: true, email: true } } } },
          },
          orderBy: { appointmentDate: 'desc' },
          take: 10,
        },
      },
    });

    if (!doctor) {
      throw new NotFoundException(`Doctor with ID ${id} not found`);
    }

    return doctor;
  }

  async findByUserId(userId: string) {
    return this.prisma.doctor.findUnique({ where: { userId }, include: DOCTOR_INCLUDE });
  }

  async update(id: string, dto: UpdateDoctorDto, requesterId: string, requesterRole: Role) {
    const doctor = await this.prisma.doctor.findUnique({ where: { id } });
    if (!doctor) {
      throw new NotFoundException(`Doctor with ID ${id} not found`);
    }

    if (requesterRole !== Role.ADMIN && doctor.userId !== requesterId) {
      throw new ForbiddenException('You can only update your own profile');
    }

    if (dto.departmentId) {
      const dept = await this.prisma.department.findUnique({ where: { id: dto.departmentId } });
      if (!dept) {
        throw new NotFoundException(`Department with ID ${dto.departmentId} not found`);
      }
    }

    return this.prisma.doctor.update({
      where: { id },
      data: dto,
      include: DOCTOR_INCLUDE,
    });
  }

  async remove(id: string) {
    const doctor = await this.prisma.doctor.findUnique({ where: { id } });
    if (!doctor) {
      throw new NotFoundException(`Doctor with ID ${id} not found`);
    }

    const appointmentCount = await this.prisma.appointment.count({
      where: { doctorId: id, status: { in: ['PENDING', 'CONFIRMED'] } },
    });
    if (appointmentCount > 0) {
      throw new ConflictException(
        `Cannot delete doctor with ${appointmentCount} active appointments`,
      );
    }

    await this.prisma.user.delete({ where: { id: doctor.userId } });
    return { message: 'Doctor deleted successfully' };
  }
}
