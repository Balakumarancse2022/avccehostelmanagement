import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Edit, Trash2, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function StudentDataSettings() {
  const navigate = useNavigate();

  const actions = [
    {
      id: 'add',
      icon: Plus,
      title: 'Add Student',
      description: 'Add a new student to the hostel',
      onClick: () => navigate('/student/add')
    },
    {
      id: 'edit',
      icon: Edit,
      title: 'Edit Student Details',
      description: 'Modify existing student information',
      onClick: () => navigate('/')
    },
    {
      id: 'delete',
      icon: Trash2,
      title: 'Delete Student',
      description: 'Remove a student from the hostel',
      onClick: () => navigate('/')
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 glass-card border-b">
        <div className="flex items-center h-16 px-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="ml-2 text-lg font-semibold">Student Data Settings</h1>
        </div>
      </header>

      <main className="p-4 max-w-lg mx-auto">
        <p className="text-sm text-muted-foreground mb-6">
          Helps warden maintain accurate parent WhatsApp numbers and student information.
        </p>

        <div className="bg-card rounded-lg border divide-y">
          {actions.map((action) => (
            <button
              key={action.id}
              onClick={action.onClick}
              className="w-full p-4 flex items-center gap-4 hover:bg-muted/50 transition-colors text-left"
            >
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                <action.icon className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-foreground">{action.title}</p>
                <p className="text-sm text-muted-foreground truncate">{action.description}</p>
              </div>
              <ChevronRight className="h-5 w-5 text-muted-foreground" />
            </button>
          ))}
        </div>
      </main>
    </div>
  );
}
