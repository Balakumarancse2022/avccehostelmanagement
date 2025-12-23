import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import StudentForm, { StudentFormData } from '@/components/StudentForm';
import { useStudents } from '@/hooks/useStudents';
import { useAuth } from '@/contexts/AuthContext';
import { uploadAvatar } from '@/lib/supabase-helpers';
import { toast } from '@/hooks/use-toast';

export default function AddStudent() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addStudent } = useStudents();
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (data: StudentFormData, avatarFile: File | null) => {
    if (!user) return;
    
    setIsLoading(true);
    
    try {
      let avatarUrl: string | null = null;
      
      // Upload avatar if a file was selected
      if (avatarFile) {
        // Generate a temporary ID for the student avatar
        const tempId = `new_${Date.now()}`;
        avatarUrl = await uploadAvatar(avatarFile, tempId, 'student');
        
        if (!avatarUrl) {
          toast({
            title: 'Warning',
            description: 'Failed to upload photo, but student will be added',
            variant: 'destructive'
          });
        }
      }
      
      const { error } = await addStudent({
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
      console.error('Error adding student:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 glass-card border-b">
        <div className="flex items-center h-16 px-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="ml-2 text-lg font-semibold">Add Student</h1>
        </div>
      </header>

      <main className="p-4 max-w-lg mx-auto">
        <StudentForm
          onSubmit={handleSubmit}
          onCancel={() => navigate(-1)}
          isLoading={isLoading}
        />
      </main>
    </div>
  );
}