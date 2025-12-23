import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import PhotoCapture from './PhotoCapture';
import { Student } from '@/hooks/useStudents';

const studentSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  year: z.string().min(1, 'Year is required'),
  branch: z.string().min(1, 'Branch is required').max(100),
  batch: z.string().optional(),
  register_number: z.string().min(1, 'Register number is required').max(50),
  institution_name: z.string().min(1, 'Institution name is required').max(200),
  mobile_number: z.string().min(10, 'Valid mobile number required').max(15),
  parent_name: z.string().min(1, "Parent's name is required").max(100),
  parent_number: z.string().min(10, 'Valid parent number required').max(15),
  address: z.string().optional(),
});

export type StudentFormData = z.infer<typeof studentSchema>;

interface StudentFormProps {
  student?: Student | null;
  onSubmit: (data: StudentFormData, avatarFile: File | null) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

export default function StudentForm({ student, onSubmit, onCancel, isLoading }: StudentFormProps) {
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(student?.avatar_url || null);

  const form = useForm<StudentFormData>({
    resolver: zodResolver(studentSchema),
    defaultValues: {
      name: student?.name || '',
      year: student?.year || '',
      branch: student?.branch || '',
      batch: student?.batch || '',
      register_number: student?.register_number || '',
      institution_name: student?.institution_name || '',
      mobile_number: student?.mobile_number || '',
      parent_name: student?.parent_name || '',
      parent_number: student?.parent_number || '',
      address: student?.address || '',
    },
  });

  useEffect(() => {
    if (student) {
      form.reset({
        name: student.name,
        year: student.year,
        branch: student.branch,
        batch: student.batch || '',
        register_number: student.register_number,
        institution_name: student.institution_name,
        mobile_number: student.mobile_number,
        parent_name: student.parent_name,
        parent_number: student.parent_number,
        address: student.address || '',
      });
      setPreviewUrl(student.avatar_url);
    }
  }, [student, form]);

  const handleImageSelect = (file: File) => {
    setAvatarFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSubmit = async (data: StudentFormData) => {
    await onSubmit(data, avatarFile);
  };

  const watchName = form.watch('name');

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
        <div className="flex justify-center">
          <PhotoCapture
            currentImage={previewUrl}
            onImageSelect={handleImageSelect}
            name={watchName}
          />
        </div>

        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Student Name</FormLabel>
              <FormControl>
                <Input placeholder="" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="year"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Year</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select year" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent className="bg-popover">
                    <SelectItem value="I Year">I Year</SelectItem>
                    <SelectItem value="II Year">II Year</SelectItem>
                    <SelectItem value="III Year">III Year</SelectItem>
                    <SelectItem value="IV Year">IV Year</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="branch"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Branch</FormLabel>
                <FormControl>
                  <Input placeholder="" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="batch"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Batch</FormLabel>
                <FormControl>
                  <Input placeholder="" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="register_number"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Register Number</FormLabel>
                <FormControl>
                  <Input placeholder="" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="institution_name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Institution Name</FormLabel>
              <FormControl>
                <Input placeholder="" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="mobile_number"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Student Mobile Number</FormLabel>
              <FormControl>
                <Input type="tel" placeholder="" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="parent_name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Parent's Name</FormLabel>
              <FormControl>
                <Input placeholder="" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="parent_number"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Parent's Mobile Number</FormLabel>
              <FormControl>
                <Input type="tel" placeholder="" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="address"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Address</FormLabel>
              <FormControl>
                <Textarea placeholder="" className="resize-none" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex gap-4">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            className="flex-1"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isLoading}
            className="flex-1 gradient-primary text-primary-foreground"
          >
            {isLoading ? 'Saving...' : student ? 'Update Student' : 'Add Student'}
          </Button>
        </div>
      </form>
    </Form>
  );
}