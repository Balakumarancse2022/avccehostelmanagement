import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MoreVertical, Edit, Trash2, Phone, MessageCircle } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Student } from '@/hooks/useStudents';
import { useSettings } from '@/hooks/useSettings';
import { generateWhatsAppUrl, generateCheckInMessage, generateCheckOutMessage } from '@/lib/supabase-helpers';

interface StudentCardProps {
  student: Student;
  onEdit: (student: Student) => void;
  onDelete: (id: string) => void;
  onToggleCheckIn: (student: Student) => void;
}

export default function StudentCard({ student, onEdit, onDelete, onToggleCheckIn }: StudentCardProps) {
  const navigate = useNavigate();
  const { settings } = useSettings();
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const handleCheckAction = () => {
    const isCheckingIn = !student.is_checked_in;
    const template = isCheckingIn 
      ? settings?.checkin_message_template || 'உங்கள் மகன்/மகள் {student_name} விடுதியில் Check-in செய்துள்ளார். நேரம்: {time}'
      : settings?.checkout_message_template || 'உங்கள் மகன்/மகள் {student_name} விடுதியிலிருந்து Check-out செய்துள்ளார். நேரம்: {time}';
    
    const message = isCheckingIn
      ? generateCheckInMessage(student.name, template)
      : generateCheckOutMessage(student.name, template);
    
    const whatsappUrl = generateWhatsAppUrl(student.parent_number, message);
    
    onToggleCheckIn(student);
    
    if (settings?.whatsapp_notifications_enabled !== false) {
      window.open(whatsappUrl, '_blank');
    }
  };

  return (
    <>
      <div className="bg-card rounded-lg border shadow-sm p-4 animate-fade-in hover:shadow-md transition-shadow">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => navigate(`/student/${student.id}`)}
            className="flex-shrink-0"
          >
            <Avatar className="h-12 w-12 border-2 border-primary/20">
              <AvatarImage src={student.avatar_url || ''} />
              <AvatarFallback className="bg-primary/10 text-primary font-medium">
                {student.name.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
          </button>

          <button 
            onClick={() => navigate(`/student/${student.id}`)}
            className="flex-1 text-left min-w-0"
          >
            <h3 className="font-medium text-foreground truncate">{student.name}</h3>
            <p className="text-sm text-muted-foreground truncate">
              {student.year} • {student.branch}
            </p>
            <p className="text-xs text-muted-foreground truncate">
              {student.register_number}
            </p>
          </button>

          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant={student.is_checked_in ? 'destructive' : 'default'}
              onClick={handleCheckAction}
              className={student.is_checked_in ? '' : 'gradient-success text-success-foreground'}
            >
              <MessageCircle className="h-4 w-4 mr-1" />
              {student.is_checked_in ? 'Check Out' : 'Check In'}
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="bg-popover">
                <DropdownMenuItem onClick={() => onEdit(student)}>
                  <Edit className="h-4 w-4 mr-2" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={() => setShowDeleteDialog(true)}
                  className="text-destructive focus:text-destructive"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Remove
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {student.is_checked_in && (
          <div className="mt-2 flex items-center gap-1 text-xs text-success">
            <div className="h-2 w-2 rounded-full bg-success animate-pulse" />
            Currently in hostel
          </div>
        )}
      </div>

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Student</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove {student.name}? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => onDelete(student.id)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
