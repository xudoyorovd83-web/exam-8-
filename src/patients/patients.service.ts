import {
  Injectable,
  NotFoundException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePatientDto } from './dto/create-patient.dto';
import { UpdatePatientDto } from './dto/update-patient.dto';
import { PaginationDto } from '../common/dto/pagination.dto';

const PATIENT_INCLUDE = {
  user: { select: { id: true, fullName: true, email: true, role: true, createdAt: true } },
};

@Injectable()
export class PatientsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}

  async create(dto: CreatePatientDto) {
    const existingUser = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (existingUser) {
      throw new ConflictException('Email is already registered');
    }

    const rounds = this.configService.get<number>('bcrypt.rounds', 10);
    const hashedPassword = await bcrypt.hash(dto.password, rounds);

    const user = await this.prisma.user.create({
      data: {
        fullName: dto.fullName,
        email: dto.email,
        password: hashedPassword,
        role: Role.PATIENT,
        patient: {
          create: {
            gender: dto.gender,
            birthDate: new Date(dto.birthDate),
            phone: dto.phone,
            address: dto.address,
          },
        },
      },
      include: { patient: true },
    });

    const { password, refreshToken, ...userInfo } = user;
    return userInfo;
  }

  async findAll(pagination: PaginationDto) {
    const [patients, total] = await Promise.all([
      this.prisma.patient.findMany({
        include: {
          ...PATIENT_INCLUDE,
          _count: { select: { appointments: true } },
        },
        skip: pagination.skip,
        take: pagination.limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.patient.count(),
    ]);

    return {
      data: patients,
      meta: {
        total,
        page: pagination.page,
        limit: pagination.limit,
        totalPages: Math.ceil(total / pagination.limit),
      },
    };
  }

  async findOne(id: string) {
    const patient = await this.prisma.patient.findUnique({
      where: { id },
      include: {
        ...PATIENT_INCLUDE,
        appointments: {
          include: {
            doctor: {
              include: {
                user: { select: { fullName: true } },
                department: { select: { name: true } },
              },
            },
          },
          orderBy: { appointmentDate: 'desc' },
          take: 10,
        },
        _count: { select: { appointments: true } },
      },
    });

    if (!patient) {
      throw new NotFoundException(`Patient with ID ${id} not found`);
    }

    return patient;
  }

  async findByUserId(userId: string) {
    return this.prisma.patient.findUnique({ where: { userId }, include: PATIENT_INCLUDE });
  }

  async update(id: string, dto: UpdatePatientDto, requesterId: string, requesterRole: Role) {
    const patient = await this.prisma.patient.findUnique({ where: { id } });
    if (!patient) {
      throw new NotFoundException(`Patient with ID ${id} not found`);
    }

    if (requesterRole !== Role.ADMIN && patient.userId !== requesterId) {
      throw new ForbiddenException('You can only update your own profile');
    }

    const updateData: any = { ...dto };
    if (dto.birthDate) updateData.birthDate = new Date(dto.birthDate);

    return this.prisma.patient.update({
      where: { id },
      data: updateData,
      include: PATIENT_INCLUDE,
    });
  }

  async remove(id: string) {
    const patient = await this.prisma.patient.findUnique({ where: { id } });
    if (!patient) {
      throw new NotFoundException(`Patient with ID ${id} not found`);
    }

    await this.prisma.user.delete({ where: { id: patient.userId } });
    return { message: 'Patient deleted successfully' };
  }
}
