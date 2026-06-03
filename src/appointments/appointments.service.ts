import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { AppointmentStatus, Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { UpdateAppointmentDto } from './dto/update-appointment.dto';
import { FilterAppointmentDto } from './dto/filter-appointment.dto';

const APPOINTMENT_INCLUDE = {
  doctor: {
    include: {
      user: { select: { fullName: true, email: true } },
      department: { select: { name: true } },
    },
  },
  patient: {
    include: { user: { select: { fullName: true, email: true } } },
  },
};

@Injectable()
export class AppointmentsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateAppointmentDto, requesterId: string, requesterRole: Role) {
    const doctor = await this.prisma.doctor.findUnique({ where: { id: dto.doctorId } });
    if (!doctor) {
      throw new NotFoundException(`Doctor with ID ${dto.doctorId} not found`);
    }

    let patientId: string;

    if (requesterRole === Role.PATIENT) {
      const patient = await this.prisma.patient.findUnique({ where: { userId: requesterId } });
      if (!patient) {
        throw new ForbiddenException('Patient profile not found for current user');
      }
      patientId = patient.id;
    } else if (requesterRole === Role.ADMIN) {
      throw new BadRequestException(
        'Admin must use patientId in request. Use the admin endpoint or book on behalf of a patient.',
      );
    } else {
      throw new ForbiddenException('Only patients and admins can create appointments');
    }

    const appointmentDate = new Date(dto.appointmentDate);
    if (appointmentDate <= new Date()) {
      throw new BadRequestException('Appointment date must be in the future');
    }

    const conflict = await this.prisma.appointment.findFirst({
      where: {
        doctorId: dto.doctorId,
        appointmentDate: {
          gte: new Date(appointmentDate.getTime() - 30 * 60 * 1000),
          lte: new Date(appointmentDate.getTime() + 30 * 60 * 1000),
        },
        status: { in: [AppointmentStatus.PENDING, AppointmentStatus.CONFIRMED] },
      },
    });

    if (conflict) {
      throw new BadRequestException('Doctor is not available at this time slot');
    }

    return this.prisma.appointment.create({
      data: {
        doctorId: dto.doctorId,
        patientId,
        appointmentDate,
        notes: dto.notes,
      },
      include: APPOINTMENT_INCLUDE,
    });
  }

  async createByAdmin(dto: CreateAppointmentDto & { patientId: string }) {
    const doctor = await this.prisma.doctor.findUnique({ where: { id: dto.doctorId } });
    if (!doctor) throw new NotFoundException(`Doctor with ID ${dto.doctorId} not found`);

    const patient = await this.prisma.patient.findUnique({ where: { id: dto.patientId } });
    if (!patient) throw new NotFoundException(`Patient with ID ${dto.patientId} not found`);

    const appointmentDate = new Date(dto.appointmentDate);
    if (appointmentDate <= new Date()) {
      throw new BadRequestException('Appointment date must be in the future');
    }

    return this.prisma.appointment.create({
      data: {
        doctorId: dto.doctorId,
        patientId: dto.patientId,
        appointmentDate,
        notes: dto.notes,
      },
      include: APPOINTMENT_INCLUDE,
    });
  }

  async findAll(filters: FilterAppointmentDto, requesterId: string, requesterRole: Role) {
    const where: any = {};

    if (filters.status) where.status = filters.status;
    if (filters.doctorId) where.doctorId = filters.doctorId;

    if (filters.patientId) {
      if (requesterRole === Role.PATIENT) {
        const patient = await this.prisma.patient.findUnique({ where: { userId: requesterId } });
        if (!patient || patient.id !== filters.patientId) {
          throw new ForbiddenException('You can only view your own appointments');
        }
      }
      where.patientId = filters.patientId;
    }

    if (requesterRole === Role.PATIENT) {
      const patient = await this.prisma.patient.findUnique({ where: { userId: requesterId } });
      if (patient) where.patientId = patient.id;
    }

    if (requesterRole === Role.DOCTOR) {
      const doctor = await this.prisma.doctor.findUnique({ where: { userId: requesterId } });
      if (doctor) where.doctorId = doctor.id;
    }

    if (filters.date) {
      const date = new Date(filters.date);
      const nextDay = new Date(date);
      nextDay.setDate(date.getDate() + 1);
      where.appointmentDate = { gte: date, lt: nextDay };
    } else {
      if (filters.dateFrom || filters.dateTo) {
        where.appointmentDate = {};
        if (filters.dateFrom) where.appointmentDate.gte = new Date(filters.dateFrom);
        if (filters.dateTo) where.appointmentDate.lte = new Date(filters.dateTo);
      }
    }

    const [appointments, total] = await Promise.all([
      this.prisma.appointment.findMany({
        where,
        include: APPOINTMENT_INCLUDE,
        skip: filters.skip,
        take: filters.limit,
        orderBy: { appointmentDate: 'desc' },
      }),
      this.prisma.appointment.count({ where }),
    ]);

    return {
      data: appointments,
      meta: {
        total,
        page: filters.page,
        limit: filters.limit,
        totalPages: Math.ceil(total / filters.limit),
      },
    };
  }

  async findOne(id: string, requesterId: string, requesterRole: Role) {
    const appointment = await this.prisma.appointment.findUnique({
      where: { id },
      include: APPOINTMENT_INCLUDE,
    });

    if (!appointment) {
      throw new NotFoundException(`Appointment with ID ${id} not found`);
    }

    if (requesterRole === Role.PATIENT) {
      const patient = await this.prisma.patient.findUnique({ where: { userId: requesterId } });
      if (!patient || appointment.patientId !== patient.id) {
        throw new ForbiddenException('You can only view your own appointments');
      }
    }

    if (requesterRole === Role.DOCTOR) {
      const doctor = await this.prisma.doctor.findUnique({ where: { userId: requesterId } });
      if (!doctor || appointment.doctorId !== doctor.id) {
        throw new ForbiddenException('You can only view appointments assigned to you');
      }
    }

    return appointment;
  }

  async update(
    id: string,
    dto: UpdateAppointmentDto,
    requesterId: string,
    requesterRole: Role,
  ) {
    const appointment = await this.prisma.appointment.findUnique({ where: { id } });
    if (!appointment) {
      throw new NotFoundException(`Appointment with ID ${id} not found`);
    }

    if (requesterRole === Role.DOCTOR) {
      const doctor = await this.prisma.doctor.findUnique({ where: { userId: requesterId } });
      if (!doctor || appointment.doctorId !== doctor.id) {
        throw new ForbiddenException('You can only update appointments assigned to you');
      }
      if (dto.appointmentDate) {
        throw new ForbiddenException('Doctors cannot change the appointment date');
      }
    }

    if (requesterRole === Role.PATIENT) {
      const patient = await this.prisma.patient.findUnique({ where: { userId: requesterId } });
      if (!patient || appointment.patientId !== patient.id) {
        throw new ForbiddenException('You can only update your own appointments');
      }
      if (dto.status && dto.status !== AppointmentStatus.CANCELLED) {
        throw new ForbiddenException('Patients can only cancel appointments');
      }
    }

    if (appointment.status === AppointmentStatus.COMPLETED) {
      throw new BadRequestException('Cannot modify a completed appointment');
    }

    if (appointment.status === AppointmentStatus.CANCELLED) {
      throw new BadRequestException('Cannot modify a cancelled appointment');
    }

    const updateData: any = { ...dto };
    if (dto.appointmentDate) updateData.appointmentDate = new Date(dto.appointmentDate);

    return this.prisma.appointment.update({
      where: { id },
      data: updateData,
      include: APPOINTMENT_INCLUDE,
    });
  }

  async remove(id: string) {
    const appointment = await this.prisma.appointment.findUnique({ where: { id } });
    if (!appointment) {
      throw new NotFoundException(`Appointment with ID ${id} not found`);
    }

    await this.prisma.appointment.delete({ where: { id } });
    return { message: 'Appointment deleted successfully' };
  }

  async getStatistics() {
    const [
      totalAppointments,
      byStatus,
      totalDoctors,
      totalPatients,
      totalDepartments,
      upcomingCount,
    ] = await Promise.all([
      this.prisma.appointment.count(),
      this.prisma.appointment.groupBy({
        by: ['status'],
        _count: { status: true },
      }),
      this.prisma.doctor.count(),
      this.prisma.patient.count(),
      this.prisma.department.count(),
      this.prisma.appointment.count({
        where: {
          appointmentDate: { gte: new Date() },
          status: { in: [AppointmentStatus.PENDING, AppointmentStatus.CONFIRMED] },
        },
      }),
    ]);

    const statusCounts = Object.fromEntries(
      Object.values(AppointmentStatus).map((s) => [s, 0]),
    );
    byStatus.forEach((item) => {
      statusCounts[item.status] = item._count.status;
    });

    return {
      totalAppointments,
      appointmentsByStatus: statusCounts,
      upcomingAppointments: upcomingCount,
      totalDoctors,
      totalPatients,
      totalDepartments,
    };
  }
}
