import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import StudentForm, { StudentFormData } from '@/components/StudentForm';
import { useStudents, Student } from '@/hooks/useStudents';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Skeleton } from '@/components/ui/skeleton';
import { uploadAvatar } from '@/lib/supabase-helpers';
import { toast } from '@/hooks/use-toast';

export default function EditStudent() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { user } = useAuth();
  const { updateStudent } = useStudents();
  const [student, setStudent] = useState<Student | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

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

  const handleSubmit = async (data: StudentFormData, avatarFile: File | null) => {
    if (!id || !user) return;

    setIsSubmitting(true);
    
    try {
      let avatarUrl = student?.avatar_url || null;
      
      // Upload avatar if a new file was selected
      if (avatarFile) {
        const uploadedUrl = await uploadAvatar(avatarFile, id, 'student');
        
        if (uploadedUrl) {
          avatarUrl = uploadedUrl;
        } else {
          toast({
            title: 'Warning',
            description: 'Failed to upload photo, but other details will be saved',
            variant: 'destructive'
          });
        }
      }
      
      const { error } = await updateStudent(id, {
        name: data.name,
        year: data.year,
        branch: data.branch,
        batch: data.batch || null,
        register_number: data.register_number,
        institution_name: data.institution_name,
        mobile_number: data.mobile_number,
        parent_name: data.parent_name,
        parent_number: data.parent_number,
        address: data.address || null,
        avatar_url: avatarUrl,
      });

      if (!error) {
        navigate('/');
      }
    } catch (error) {
      console.error('Error updating student:', error);
    } finally {
      setIsSubmitting(false);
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
        <main className="p-4 max-w-lg mx-auto space-y-4">
          <Skeleton className="h-24 w-24 rounded-full mx-auto" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 glass-card border-b">
        <div className="flex items-center h-16 px-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="ml-2 text-lg font-semibold">Edit Student</h1>
        </div>
      </header>

      <main className="p-4 max-w-lg mx-auto">
        <StudentForm
          student={student}
          onSubmit={handleSubmit}
          onCancel={() => navigate(-1)}
          isLoading={isSubmitting}
        />
      </main>
    </div>
  );
}