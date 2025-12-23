import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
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
import { useSettings } from '@/hooks/useSettings';

const hostelSchema = z.object({
  hostel_name: z.string().optional(),
  warden_contact: z.string().optional(),
  hostel_address: z.string().optional(),
});

type HostelFormData = z.infer<typeof hostelSchema>;

export default function HostelSettings() {
  const navigate = useNavigate();
  const { settings, profile, updateSettings, loading } = useSettings();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<HostelFormData>({
    resolver: zodResolver(hostelSchema),
    defaultValues: {
      hostel_name: '',
      warden_contact: '',
      hostel_address: '',
    },
  });

  useEffect(() => {
    if (settings) {
      form.reset({
        hostel_name: settings.hostel_name || '',
        warden_contact: settings.warden_contact || '',
        hostel_address: settings.hostel_address || '',
      });
    }
  }, [settings, form]);

  const handleSubmit = async (data: HostelFormData) => {
    setIsSubmitting(true);
    await updateSettings(data);
    setIsSubmitting(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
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
          <h1 className="ml-2 text-lg font-semibold">Hostel Information</h1>
        </div>
      </header>

      <main className="p-4 max-w-lg mx-auto">
        <p className="text-sm text-muted-foreground mb-6">
          These details will appear in messages sent to parents and help personalize the app for your hostel.
        </p>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="hostel_name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Hostel Name</FormLabel>
                  <FormControl>
                    <Input placeholder="" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="bg-muted/50 rounded-lg p-4">
              <p className="text-sm font-medium text-foreground">Warden Name</p>
              <p className="text-sm text-muted-foreground">{profile?.name || 'Not set'}</p>
              <p className="text-xs text-muted-foreground mt-1">Edit in My Profile</p>
            </div>

            <FormField
              control={form.control}
              name="warden_contact"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Warden Contact Number</FormLabel>
                  <FormControl>
                    <Input type="tel" placeholder="" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="hostel_address"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Hostel Address (Optional)</FormLabel>
                  <FormControl>
                    <Textarea placeholder="" className="resize-none" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full gradient-primary text-primary-foreground"
            >
              {isSubmitting ? 'Saving...' : 'Save Changes'}
            </Button>
          </form>
        </Form>
      </main>
    </div>
  );
}
