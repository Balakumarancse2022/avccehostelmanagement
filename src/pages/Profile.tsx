import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Edit2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
import { useAuth } from '@/contexts/AuthContext';
import { useSettings } from '@/hooks/useSettings';
import PhotoCapture from '@/components/PhotoCapture';
import { uploadAvatar } from '@/lib/supabase-helpers';
import { toast } from '@/hooks/use-toast';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

const profileSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  mobile_number: z.string().min(10, 'Valid mobile number required').max(15),
  gender: z.string().optional(),
  institution_name: z.string().optional(),
});

type ProfileFormData = z.infer<typeof profileSchema>;

export default function Profile() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { profile, updateProfile, loading } = useSettings();
  const [isEditing, setIsEditing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const form = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: '',
      mobile_number: '',
      gender: '',
      institution_name: '',
    },
  });

  useEffect(() => {
    if (profile) {
      form.reset({
        name: profile.name || '',
        mobile_number: profile.mobile_number || '',
        gender: profile.gender || '',
        institution_name: profile.institution_name || '',
      });
      setPreviewUrl(profile.avatar_url);
    }
  }, [profile, form]);

  useEffect(() => {
    if (!user) {
      navigate('/auth');
    }
  }, [user, navigate]);

  const handleImageSelect = (file: File) => {
    setAvatarFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSubmit = async (data: ProfileFormData) => {
    if (!user) return;
    
    setIsSubmitting(true);
    
    try {
      let avatarUrl = profile?.avatar_url || null;
      
      // Upload avatar if a new file was selected
      if (avatarFile) {
        const uploadedUrl = await uploadAvatar(avatarFile, user.id, 'warden');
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
      
      await updateProfile({
        ...data,
        avatar_url: avatarUrl
      });
      
      setAvatarFile(null);
      setIsEditing(false);
      toast({
        title: 'Success',
        description: 'Profile updated successfully',
      });
    } catch (error) {
      console.error('Error updating profile:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setAvatarFile(null);
    setPreviewUrl(profile?.avatar_url || null);
    if (profile) {
      form.reset({
        name: profile.name || '',
        mobile_number: profile.mobile_number || '',
        gender: profile.gender || '',
        institution_name: profile.institution_name || '',
      });
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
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
        <div className="flex items-center justify-between h-16 px-4">
          <div className="flex items-center">
            <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <h1 className="ml-2 text-lg font-semibold">My Profile</h1>
          </div>
          {!isEditing && (
            <Button variant="ghost" size="icon" onClick={() => setIsEditing(true)}>
              <Edit2 className="h-5 w-5" />
            </Button>
          )}
        </div>
      </header>

      <main className="p-4 max-w-lg mx-auto">
        {isEditing ? (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
              <div className="flex justify-center">
                <PhotoCapture
                  currentImage={previewUrl}
                  onImageSelect={handleImageSelect}
                  name={form.watch('name')}
                />
              </div>

              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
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
                    <FormLabel>Mobile Number</FormLabel>
                    <FormControl>
                      <Input type="tel" placeholder="" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="gender"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Gender</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select gender" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="bg-popover">
                        <SelectItem value="Male">Male</SelectItem>
                        <SelectItem value="Female">Female</SelectItem>
                        <SelectItem value="Others">Others</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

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

              <div className="flex gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCancelEdit}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 gradient-primary text-primary-foreground"
                >
                  {isSubmitting ? 'Saving...' : 'Save Changes'}
                </Button>
              </div>
            </form>
          </Form>
        ) : (
          <div className="space-y-6">
            <div className="flex justify-center">
              <Avatar className="h-24 w-24">
                <AvatarImage src={previewUrl || undefined} alt={profile?.name} />
                <AvatarFallback className="text-2xl bg-primary text-primary-foreground">
                  {profile?.name ? getInitials(profile.name) : 'W'}
                </AvatarFallback>
              </Avatar>
            </div>

            <div className="bg-card rounded-lg border divide-y">
              <div className="p-4">
                <p className="text-sm text-muted-foreground">Name</p>
                <p className="font-medium text-foreground">{profile?.name || '-'}</p>
              </div>
              <div className="p-4">
                <p className="text-sm text-muted-foreground">Mobile Number</p>
                <p className="font-medium text-foreground">{profile?.mobile_number || '-'}</p>
              </div>
              <div className="p-4">
                <p className="text-sm text-muted-foreground">Gender</p>
                <p className="font-medium text-foreground">{profile?.gender || '-'}</p>
              </div>
              <div className="p-4">
                <p className="text-sm text-muted-foreground">Institution Name</p>
                <p className="font-medium text-foreground">{profile?.institution_name || '-'}</p>
              </div>
              <div className="p-4">
                <p className="text-sm text-muted-foreground">Email</p>
                <p className="font-medium text-foreground">{user?.email || '-'}</p>
              </div>
            </div>

            <Button
              onClick={() => setIsEditing(true)}
              className="w-full gradient-primary text-primary-foreground"
            >
              Edit Profile
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}
