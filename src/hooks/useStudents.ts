import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

export interface Student {
  id: string;
  name: string;
  year: string;
  branch: string;
  batch: string | null;
  register_number: string;
  institution_name: string;
  mobile_number: string;
  parent_name: string;
  parent_number: string;
  address: string | null;
  avatar_url: string | null;
  is_checked_in: boolean;
  last_action_at: string | null;
  created_at: string;
}

export type Filters = Record<string, string[]>;

export function useStudents() {
  const { user } = useAuth();
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<Filters>({});
  const [searchQuery, setSearchQuery] = useState('');

  const fetchStudents = useCallback(async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      let query = supabase
        .from('students')
        .select('*')
        .eq('user_id', user.id)
        .order('name');

      if (filters.year && filters.year.length > 0) {
        query = query.in('year', filters.year);
      }
      if (filters.branch && filters.branch.length > 0) {
        query = query.in('branch', filters.branch);
      }
      if (filters.batch && filters.batch.length > 0) {
        query = query.in('batch', filters.batch);
      }
      if (filters.institution_name && filters.institution_name.length > 0) {
        query = query.in('institution_name', filters.institution_name);
      }

      const { data, error } = await query;

      if (error) throw error;
      
      let filtered = data || [];
      if (searchQuery) {
        const search = searchQuery.toLowerCase();
        filtered = filtered.filter(s => 
          s.name.toLowerCase().includes(search) ||
          s.register_number.toLowerCase().includes(search) ||
          s.branch.toLowerCase().includes(search)
        );
      }
      
      setStudents(filtered);
    } catch (error) {
      console.error('Error fetching students:', error);
      toast({
        title: 'Error',
        description: 'Failed to fetch students',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  }, [user, filters, searchQuery]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  const addStudent = async (studentData: Omit<Student, 'id' | 'is_checked_in' | 'last_action_at' | 'created_at'>) => {
    if (!user) return { error: new Error('Not authenticated') };

    if (studentData.mobile_number === studentData.parent_number) {
      toast({
        title: 'Validation Error',
        description: "Same mobile number can't be used for student and parent",
        variant: 'destructive'
      });
      return { error: new Error("Same mobile number can't be used") };
    }

    try {
      const { data: existing } = await supabase
        .from('students')
        .select('id')
        .eq('user_id', user.id)
        .eq('register_number', studentData.register_number)
        .maybeSingle();

      if (existing) {
        toast({
          title: 'Validation Error',
          description: 'Register number already exists',
          variant: 'destructive'
        });
        return { error: new Error('Already Exist') };
      }

      const { error } = await supabase
        .from('students')
        .insert({ ...studentData, user_id: user.id });

      if (error) throw error;

      toast({
        title: 'Success',
        description: 'Student added successfully'
      });
      
      fetchStudents();
      return { error: null };
    } catch (error) {
      console.error('Error adding student:', error);
      toast({
        title: 'Error',
        description: 'Failed to add student',
        variant: 'destructive'
      });
      return { error: error as Error };
    }
  };

  const updateStudent = async (id: string, studentData: Partial<Student>) => {
    if (!user) return { error: new Error('Not authenticated') };

    if (studentData.mobile_number && studentData.parent_number && 
        studentData.mobile_number === studentData.parent_number) {
      toast({
        title: 'Validation Error',
        description: "Same mobile number can't be used for student and parent",
        variant: 'destructive'
      });
      return { error: new Error("Same mobile number can't be used") };
    }

    try {
      if (studentData.register_number) {
        const { data: existing } = await supabase
          .from('students')
          .select('id')
          .eq('user_id', user.id)
          .eq('register_number', studentData.register_number)
          .neq('id', id)
          .maybeSingle();

        if (existing) {
          toast({
            title: 'Validation Error',
            description: 'Register number already exists',
            variant: 'destructive'
          });
          return { error: new Error('Already Exist') };
        }
      }

      const { error } = await supabase
        .from('students')
        .update(studentData)
        .eq('id', id)
        .eq('user_id', user.id);

      if (error) throw error;

      toast({
        title: 'Success',
        description: 'Student updated successfully'
      });
      
      fetchStudents();
      return { error: null };
    } catch (error) {
      console.error('Error updating student:', error);
      toast({
        title: 'Error',
        description: 'Failed to update student',
        variant: 'destructive'
      });
      return { error: error as Error };
    }
  };

  const deleteStudent = async (id: string): Promise<{ error: Error | null; deletedStudent?: Student }> => {
    if (!user) return { error: new Error('Not authenticated') };

    // Find the student before deleting for undo functionality
    const studentToDelete = students.find(s => s.id === id);
    if (!studentToDelete) return { error: new Error('Student not found') };

    try {
      const { error } = await supabase
        .from('students')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id);

      if (error) throw error;
      
      // Optimistically update the UI
      setStudents(prev => prev.filter(s => s.id !== id));
      
      return { error: null, deletedStudent: studentToDelete };
    } catch (error) {
      console.error('Error deleting student:', error);
      toast({
        title: 'Error',
        description: 'Failed to remove student',
        variant: 'destructive'
      });
      return { error: error as Error };
    }
  };

  const restoreStudent = async (student: Student): Promise<{ error: Error | null }> => {
    if (!user) return { error: new Error('Not authenticated') };

    try {
      const { error } = await supabase
        .from('students')
        .insert({
          id: student.id,
          user_id: user.id,
          name: student.name,
          year: student.year,
          branch: student.branch,
          batch: student.batch,
          register_number: student.register_number,
          institution_name: student.institution_name,
          mobile_number: student.mobile_number,
          parent_name: student.parent_name,
          parent_number: student.parent_number,
          address: student.address,
          avatar_url: student.avatar_url,
          is_checked_in: student.is_checked_in,
          last_action_at: student.last_action_at,
        });

      if (error) throw error;

      toast({
        title: 'Success',
        description: 'Student restored successfully'
      });
      
      fetchStudents();
      return { error: null };
    } catch (error) {
      console.error('Error restoring student:', error);
      toast({
        title: 'Error',
        description: 'Failed to restore student',
        variant: 'destructive'
      });
      return { error: error as Error };
    }
  };

  const toggleCheckIn = async (student: Student) => {
    if (!user) return { error: new Error('Not authenticated') };

    try {
      const newStatus = !student.is_checked_in;
      const { error: updateError } = await supabase
        .from('students')
        .update({ 
          is_checked_in: newStatus,
          last_action_at: new Date().toISOString()
        })
        .eq('id', student.id)
        .eq('user_id', user.id);

      if (updateError) throw updateError;

      const { error: logError } = await supabase
        .from('attendance_logs')
        .insert({
          student_id: student.id,
          user_id: user.id,
          action_type: newStatus ? 'checkin' : 'checkout'
        });

      if (logError) throw logError;

      fetchStudents();
      return { error: null, newStatus };
    } catch (error) {
      console.error('Error toggling check-in:', error);
      toast({
        title: 'Error',
        description: 'Failed to update status',
        variant: 'destructive'
      });
      return { error: error as Error };
    }
  };

  const getFilterOptions = useCallback(async () => {
    if (!user) return { years: [], branches: [], batches: [], institutions: [] };

    const { data } = await supabase
      .from('students')
      .select('year, branch, batch, institution_name')
      .eq('user_id', user.id);

    if (!data) return { years: [], branches: [], batches: [], institutions: [] };

    const years = [...new Set(data.map(s => s.year))].filter(Boolean);
    const branches = [...new Set(data.map(s => s.branch))].filter(Boolean);
    const batches = [...new Set(data.map(s => s.batch))].filter(Boolean) as string[];
    const institutions = [...new Set(data.map(s => s.institution_name))].filter(Boolean);

    return { years, branches, batches, institutions };
  }, [user]);

  return {
    students,
    loading,
    filters,
    setFilters,
    searchQuery,
    setSearchQuery,
    addStudent,
    updateStudent,
    deleteStudent,
    restoreStudent,
    toggleCheckIn,
    getFilterOptions,
    refetch: fetchStudents
  };
}
