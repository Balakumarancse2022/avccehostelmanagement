import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Filter, Plus, Users, Undo2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import Header from '@/components/Header';
import StudentCard from '@/components/StudentCard';
import FilterPanel from '@/components/FilterPanel';
import DownloadReport from '@/components/DownloadReport';
import { useAuth } from '@/contexts/AuthContext';
import { useStudents, Student } from '@/hooks/useStudents';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from '@/hooks/use-toast';

export default function Index() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { 
    students, 
    loading, 
    filters, 
    setFilters, 
    searchQuery, 
    setSearchQuery, 
    deleteStudent,
    restoreStudent,
    toggleCheckIn,
    getFilterOptions 
  } = useStudents();
  
  const [filterOpen, setFilterOpen] = useState(false);
  const [filterCategories, setFilterCategories] = useState<any[]>([]);
  const [deletedStudent, setDeletedStudent] = useState<Student | null>(null);
  const [undoTimer, setUndoTimer] = useState<number>(0);
  const [undoTimeoutId, setUndoTimeoutId] = useState<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    const loadFilterOptions = async () => {
      const options = await getFilterOptions();
      setFilterCategories([
        {
          key: 'year',
          label: 'Year',
          options: options.years.map(y => ({ value: y, label: y }))
        },
        {
          key: 'branch',
          label: 'Branch',
          options: options.branches.map(b => ({ value: b, label: b }))
        },
        {
          key: 'batch',
          label: 'Batch',
          options: options.batches.map(b => ({ value: b, label: b }))
        },
        {
          key: 'institution_name',
          label: 'Institution',
          options: options.institutions.map(i => ({ value: i, label: i }))
        }
      ]);
    };

    if (user) {
      loadFilterOptions();
    }
  }, [user, getFilterOptions]);

  // Cleanup undo timer on unmount
  useEffect(() => {
    return () => {
      if (undoTimeoutId) {
        clearTimeout(undoTimeoutId);
      }
    };
  }, [undoTimeoutId]);

  // Timer countdown effect
  useEffect(() => {
    let intervalId: NodeJS.Timeout | null = null;
    
    if (undoTimer > 0) {
      intervalId = setInterval(() => {
        setUndoTimer(prev => {
          if (prev <= 1) {
            setDeletedStudent(null);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [undoTimer > 0]);

  const handleEdit = (student: Student) => {
    navigate(`/student/edit/${student.id}`);
  };

  const handleDelete = async (id: string) => {
    // Clear any existing undo state
    if (undoTimeoutId) {
      clearTimeout(undoTimeoutId);
    }
    setDeletedStudent(null);

    const result = await deleteStudent(id);
    
    if (!result.error && result.deletedStudent) {
      setDeletedStudent(result.deletedStudent);
      setUndoTimer(15);
      
      toast({
        title: 'Student Removed',
        description: `${result.deletedStudent.name} has been removed. You can undo this action.`,
      });

      // Set timeout to clear the undo option after 15 seconds
      const timeoutId = setTimeout(() => {
        setDeletedStudent(null);
        setUndoTimer(0);
      }, 15000);
      
      setUndoTimeoutId(timeoutId);
    }
  };

  const handleUndo = useCallback(async () => {
    if (!deletedStudent) return;

    // Clear the timeout
    if (undoTimeoutId) {
      clearTimeout(undoTimeoutId);
      setUndoTimeoutId(null);
    }

    const result = await restoreStudent(deletedStudent);
    
    if (!result.error) {
      setDeletedStudent(null);
      setUndoTimer(0);
    }
  }, [deletedStudent, restoreStudent, undoTimeoutId]);

  const handleApplyFilters = (newFilters: Record<string, string[]>) => {
    setFilters(newFilters);
  };

  const handleClearFilters = () => {
    setFilters({});
  };

  const activeFilterCount = Object.values(filters).flat().length;
  const checkedInCount = students.filter(s => s.is_checked_in).length;

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="p-4 pb-24">
        {/* Undo Banner */}
        {deletedStudent && undoTimer > 0 && (
          <div className="mb-4 bg-warning/10 border border-warning/20 rounded-lg p-3 flex items-center justify-between animate-fade-in">
            <div className="flex items-center gap-2">
              <span className="text-sm text-foreground">
                <strong>{deletedStudent.name}</strong> removed
              </span>
              <span className="text-xs text-muted-foreground">
                ({undoTimer}s)
              </span>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={handleUndo}
              className="flex items-center gap-1"
            >
              <Undo2 className="h-4 w-4" />
              Undo
            </Button>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-card rounded-lg border p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                <Users className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{students.length}</p>
                <p className="text-sm text-muted-foreground">Total Students</p>
              </div>
            </div>
          </div>
          <div className="bg-card rounded-lg border p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-success/10 flex items-center justify-center">
                <div className="h-3 w-3 rounded-full bg-success" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{checkedInCount}</p>
                <p className="text-sm text-muted-foreground">Checked In</p>
              </div>
            </div>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="flex gap-2 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search students..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <Sheet open={filterOpen} onOpenChange={setFilterOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="relative">
                <Filter className="h-4 w-4" />
                {activeFilterCount > 0 && (
                  <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center">
                    {activeFilterCount}
                  </span>
                )}
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-full sm:max-w-md p-0">
              <FilterPanel
                categories={filterCategories}
                selectedFilters={filters}
                onApply={handleApplyFilters}
                onClear={handleClearFilters}
                onClose={() => setFilterOpen(false)}
              />
            </SheetContent>
          </Sheet>

          <DownloadReport />
        </div>

        {/* Student List */}
        <div className="space-y-3">
          {loading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-24 rounded-lg" />
            ))
          ) : students.length === 0 ? (
            <div className="text-center py-12">
              <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium text-foreground mb-2">No students found</h3>
              <p className="text-muted-foreground mb-4">
                {searchQuery || activeFilterCount > 0 
                  ? 'Try adjusting your search or filters'
                  : 'Add your first student to get started'}
              </p>
              {!searchQuery && activeFilterCount === 0 && (
                <Button onClick={() => navigate('/student/add')} className="gradient-primary text-primary-foreground">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Student
                </Button>
              )}
            </div>
          ) : (
            students.map((student) => (
              <StudentCard
                key={student.id}
                student={student}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onToggleCheckIn={toggleCheckIn}
              />
            ))
          )}
        </div>
      </main>

      {/* Floating Add Button */}
      <Button
        onClick={() => navigate('/student/add')}
        className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-lg gradient-primary text-primary-foreground"
        size="icon"
      >
        <Plus className="h-6 w-6" />
      </Button>
    </div>
  );
}