import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Building, MessageSquare, Users, Trash2, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

const settingsSections = [
  {
    id: 'hostel',
    icon: Building,
    title: 'Hostel Information',
    description: 'Hostel name, warden details, address',
    path: '/settings/hostel'
  },
  {
    id: 'message',
    icon: MessageSquare,
    title: 'Message Settings',
    description: 'Check-in/out message templates',
    path: '/settings/message'
  },
  {
    id: 'student',
    icon: Users,
    title: 'Student Data Settings',
    description: 'Manage student information',
    path: '/settings/student'
  },
  {
    id: 'activity',
    icon: Trash2,
    title: 'Activity / Clear Logs',
    description: 'Clear attendance history',
    path: '/settings/activity'
  }
];

export default function Settings() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 glass-card border-b">
        <div className="flex items-center h-16 px-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="ml-2 text-lg font-semibold">Settings</h1>
        </div>
      </header>

      <main className="p-4 max-w-lg mx-auto">
        <div className="bg-card rounded-lg border divide-y">
          {settingsSections.map((section) => (
            <button
              key={section.id}
              onClick={() => navigate(section.path)}
              className="w-full p-4 flex items-center gap-4 hover:bg-muted/50 transition-colors text-left"
            >
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                <section.icon className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-foreground">{section.title}</p>
                <p className="text-sm text-muted-foreground truncate">{section.description}</p>
              </div>
              <ChevronRight className="h-5 w-5 text-muted-foreground" />
            </button>
          ))}
        </div>
      </main>
    </div>
  );
}
