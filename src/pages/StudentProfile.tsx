import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Phone, MapPin, Building, GraduationCap, Edit, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useStudents, Student } from '@/hooks/useStudents';
import { useSettings } from '@/hooks/useSettings';
import { generateWhatsAppUrl, generateCheckInMessage, generateCheckOutMessage } from '@/lib/supabase-helpers';
import { Skeleton } from '@/components/ui/skeleton';

export default function StudentProfile() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { user } = useAuth();
  const { toggleCheckIn, refetch } = useStudents();
  const { settings } = useSettings();
  const [student, setStudent] = useState<Student | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStudent = async () => {
      if (!user || !id) return;

      const { data, error } = await supabase
        .from('students')
        .select('*')
        .eq('id', id)
        .eq('user_id', user.id)
        .maybeSingle();

      if (error || !data) {
        navigate('/');
        return;
      }

      setStudent(data);
      setLoading(false);
    };

    fetchStudent();
  }, [id, user, navigate]);

  const handleCheckAction = async () => {
    if (!student) return;

    const isCheckingIn = !student.is_checked_in;
    const template = isCheckingIn 
      ? settings?.checkin_message_template || 'உங்கள் மகன்/மகள் {student_name} விடுதியில் Check-in செய்துள்ளார். நேரம்: {time}'
      : settings?.checkout_message_template || 'உங்கள் மகன்/மகள் {student_name} விடுதியிலிருந்து Check-out செய்துள்ளார். நேரம்: {time}';
    
    const message = isCheckingIn
      ? generateCheckInMessage(student.name, template)
      : generateCheckOutMessage(student.name, template);
    
    const whatsappUrl = generateWhatsAppUrl(student.parent_number, message);
    
    await toggleCheckIn(student);
    setStudent(prev => prev ? { ...prev, is_checked_in: !prev.is_checked_in } : null);
    
    if (settings?.whatsapp_notifications_enabled !== false) {
      window.open(whatsappUrl, '_blank');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <header className="sticky top-0 z-50 glass-card border-b">
          <div className="flex items-center h-16 px-4">
            <Skeleton className="h-10 w-10 rounded-md" />
            <Skeleton className="ml-2 h-6 w-32" />
          </div>
        </header>
        <main className="p-4 space-y-4">
          <div className="flex flex-col items-center">
            <Skeleton className="h-24 w-24 rounded-full" />
            <Skeleton className="h-6 w-40 mt-4" />
            <Skeleton className="h-4 w-32 mt-2" />
          </div>
        </main>
      </div>
    );
  }

  if (!student) return null;

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 glass-card border-b">
        <div className="flex items-center justify-between h-16 px-4">
          <div className="flex items-center">
            <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <h1 className="ml-2 text-lg font-semibold">Student Profile</h1>
          </div>
          <Button variant="ghost" size="icon" onClick={() => navigate(`/student/edit/${student.id}`)}>
            <Edit className="h-5 w-5" />
          </Button>
        </div>
      </header>

      <main className="p-4 max-w-lg mx-auto">
        {/* Profile Header */}
        <div className="text-center mb-6">
          <Avatar className="h-24 w-24 mx-auto border-4 border-primary/20">
            <AvatarImage src={student.avatar_url || ''} />
            <AvatarFallback className="bg-primary/10 text-primary text-2xl">
              {student.name.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <h2 className="mt-4 text-xl font-semibold text-foreground">{student.name}</h2>
          <p className="text-muted-foreground">{student.register_number}</p>
          <Badge 
            variant={student.is_checked_in ? 'default' : 'secondary'}
            className={student.is_checked_in ? 'bg-success text-success-foreground mt-2' : 'mt-2'}
          >
            {student.is_checked_in ? 'Checked In' : 'Checked Out'}
          </Badge>
        </div>

        {/* Quick Action */}
        <Button
          onClick={handleCheckAction}
          className={`w-full mb-6 ${student.is_checked_in ? 'bg-destructive hover:bg-destructive/90' : 'gradient-success'} text-primary-foreground`}
        >
          <MessageCircle className="h-4 w-4 mr-2" />
          {student.is_checked_in ? 'Check Out & Notify Parent' : 'Check In & Notify Parent'}
        </Button>

        {/* Details */}
        <div className="bg-card rounded-lg border divide-y">
          <div className="p-4 flex items-center gap-4">
            <GraduationCap className="h-5 w-5 text-muted-foreground" />
            <div>
              <p className="text-sm text-muted-foreground">Academic</p>
              <p className="font-medium">{student.year} • {student.branch}</p>
              {student.batch && <p className="text-sm text-muted-foreground">Batch: {student.batch}</p>}
            </div>
          </div>

          <div className="p-4 flex items-center gap-4">
            <Building className="h-5 w-5 text-muted-foreground" />
            <div>
              <p className="text-sm text-muted-foreground">Institution</p>
              <p className="font-medium">{student.institution_name}</p>
            </div>
          </div>

          <div className="p-4 flex items-center gap-4">
            <Phone className="h-5 w-5 text-muted-foreground" />
            <div>
              <p className="text-sm text-muted-foreground">Student Mobile</p>
              <a href={`tel:${student.mobile_number}`} className="font-medium text-primary">
                {student.mobile_number}
              </a>
            </div>
          </div>

          <div className="p-4 flex items-center gap-4">
            <Phone className="h-5 w-5 text-muted-foreground" />
            <div>
              <p className="text-sm text-muted-foreground">Parent: {student.parent_name}</p>
              <a href={`tel:${student.parent_number}`} className="font-medium text-primary">
                {student.parent_number}
              </a>
            </div>
          </div>

          {student.address && (
            <div className="p-4 flex items-start gap-4">
              <MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
              <div>
                <p className="text-sm text-muted-foreground">Address</p>
                <p className="font-medium">{student.address}</p>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
