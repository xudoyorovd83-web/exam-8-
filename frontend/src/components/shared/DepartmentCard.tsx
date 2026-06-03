import Link from 'next/link';
import { ArrowRight, Users } from 'lucide-react';
import { Department } from '@/types';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { DEPARTMENT_ICONS } from '@/lib/constants';

interface DepartmentCardProps {
  department: Department;
  showLink?: boolean;
}

const DEPT_COLORS = [
  'from-blue-500 to-blue-600',
  'from-sky-500 to-sky-600',
  'from-indigo-500 to-indigo-600',
  'from-violet-500 to-violet-600',
  'from-teal-500 to-teal-600',
  'from-cyan-500 to-cyan-600',
  'from-green-500 to-green-600',
  'from-rose-500 to-rose-600',
];

function getDeptColor(name: string) {
  const idx = name.charCodeAt(0) % DEPT_COLORS.length;
  return DEPT_COLORS[idx];
}

export function DepartmentCard({ department, showLink = true }: DepartmentCardProps) {
  const emoji = DEPARTMENT_ICONS[department.name] || '🏥';
  const gradient = getDeptColor(department.name);
  const doctorCount = department._count?.doctors ?? (department.doctors?.length ?? 0);

  return (
    <Card className="group hover:shadow-card-hover transition-all duration-300 overflow-hidden">
      <CardContent className="p-6">
        <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${gradient} flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform duration-300`}>
          {emoji}
        </div>
        <h3 className="text-lg font-semibold text-foreground mb-2">{department.name}</h3>
        {department.description && (
          <p className="text-sm text-muted-foreground leading-relaxed mb-4 line-clamp-2">
            {department.description}
          </p>
        )}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <Users className="h-4 w-4 text-primary" />
            <span>{doctorCount} {doctorCount === 1 ? 'Doctor' : 'Doctors'}</span>
          </div>
          {showLink && (
            <Button variant="ghost" size="sm" asChild className="h-7 px-2 text-primary hover:text-primary">
              <Link href="/doctors">
                View <ArrowRight className="ml-1 h-3 w-3" />
              </Link>
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
