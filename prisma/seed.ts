import { PrismaClient, Role, Gender, AppointmentStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  const hashedPassword = await bcrypt.hash('Password123!', 10);

  // Admin
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@hospital.com' },
    update: {},
    create: {
      fullName: 'System Administrator',
      email: 'admin@hospital.com',
      password: hashedPassword,
      role: Role.ADMIN,
    },
  });
  console.log('Admin created:', adminUser.email);

  // Departments
  const cardiology = await prisma.department.upsert({
    where: { name: 'Cardiology' },
    update: {},
    create: {
      name: 'Cardiology',
      description: 'Heart and cardiovascular system specialists',
    },
  });

  const neurology = await prisma.department.upsert({
    where: { name: 'Neurology' },
    update: {},
    create: {
      name: 'Neurology',
      description: 'Brain, spinal cord and nervous system specialists',
    },
  });

  const orthopedics = await prisma.department.upsert({
    where: { name: 'Orthopedics' },
    update: {},
    create: {
      name: 'Orthopedics',
      description: 'Musculoskeletal system specialists',
    },
  });
  console.log('Departments created');

  // Doctor 1
  const doctorUser1 = await prisma.user.upsert({
    where: { email: 'dr.smith@hospital.com' },
    update: {},
    create: {
      fullName: 'Dr. John Smith',
      email: 'dr.smith@hospital.com',
      password: hashedPassword,
      role: Role.DOCTOR,
      doctor: {
        create: {
          departmentId: cardiology.id,
          specialization: 'Interventional Cardiology',
          experience: 12,
          phone: '+1-555-0101',
        },
      },
    },
  });

  // Doctor 2
  const doctorUser2 = await prisma.user.upsert({
    where: { email: 'dr.jones@hospital.com' },
    update: {},
    create: {
      fullName: 'Dr. Sarah Jones',
      email: 'dr.jones@hospital.com',
      password: hashedPassword,
      role: Role.DOCTOR,
      doctor: {
        create: {
          departmentId: neurology.id,
          specialization: 'Clinical Neurology',
          experience: 8,
          phone: '+1-555-0102',
        },
      },
    },
  });
  console.log('Doctors created');

  // Patient 1
  const patientUser1 = await prisma.user.upsert({
    where: { email: 'patient1@example.com' },
    update: {},
    create: {
      fullName: 'Alice Johnson',
      email: 'patient1@example.com',
      password: hashedPassword,
      role: Role.PATIENT,
      patient: {
        create: {
          gender: Gender.FEMALE,
          birthDate: new Date('1990-05-15'),
          phone: '+1-555-0201',
          address: '123 Main St, New York, NY 10001',
        },
      },
    },
  });

  // Patient 2
  const patientUser2 = await prisma.user.upsert({
    where: { email: 'patient2@example.com' },
    update: {},
    create: {
      fullName: 'Bob Williams',
      email: 'patient2@example.com',
      password: hashedPassword,
      role: Role.PATIENT,
      patient: {
        create: {
          gender: Gender.MALE,
          birthDate: new Date('1985-11-22'),
          phone: '+1-555-0202',
          address: '456 Oak Ave, Los Angeles, CA 90001',
        },
      },
    },
  });
  console.log('Patients created');

  // Appointments
  const doctor1 = await prisma.doctor.findUnique({ where: { userId: doctorUser1.id } });
  const doctor2 = await prisma.doctor.findUnique({ where: { userId: doctorUser2.id } });
  const patient1 = await prisma.patient.findUnique({ where: { userId: patientUser1.id } });
  const patient2 = await prisma.patient.findUnique({ where: { userId: patientUser2.id } });

  if (doctor1 && doctor2 && patient1 && patient2) {
    await prisma.appointment.createMany({
      data: [
        {
          doctorId: doctor1.id,
          patientId: patient1.id,
          appointmentDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
          status: AppointmentStatus.CONFIRMED,
          notes: 'Regular checkup',
        },
        {
          doctorId: doctor2.id,
          patientId: patient1.id,
          appointmentDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
          status: AppointmentStatus.PENDING,
          notes: 'First consultation',
        },
        {
          doctorId: doctor1.id,
          patientId: patient2.id,
          appointmentDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
          status: AppointmentStatus.COMPLETED,
          notes: 'Follow-up visit',
        },
      ],
      skipDuplicates: true,
    });
  }
  console.log('Appointments created');

  console.log('\n=== Seed completed successfully ===');
  console.log('Admin credentials:  admin@hospital.com / Password123!');
  console.log('Doctor credentials: dr.smith@hospital.com / Password123!');
  console.log('Patient credentials: patient1@example.com / Password123!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
