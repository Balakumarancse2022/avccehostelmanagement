import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { useSettings } from '@/hooks/useSettings';

const pinSchema = z.object({
  app_pin: z.string().min(4, 'PIN must be at least 4 characters').max(8),
  confirm_pin: z.string().min(4, 'PIN must be at least 4 characters').max(8),
}).refine((data) => data.app_pin === data.confirm_pin, {
  message: "PINs don't match",
  path: ["confirm_pin"],
});

type PinFormData = z.infer<typeof pinSchema>;

export default function PinSettings() {
  const navigate = useNavigate();
  const { settings, updateSettings, loading } = useSettings();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPin, setShowPin] = useState(false);
  const [autoLock, setAutoLock] = useState(false);

  const form = useForm<PinFormData>({
    resolver: zodResolver(pinSchema),
    defaultValues: {
      app_pin: '',
      confirm_pin: '',
    },
  });

  useEffect(() => {
    if (settings) {
      setAutoLock(settings.auto_lock_enabled);
    }
  }, [settings]);

  const handleSubmit = async (data: PinFormData) => {
    setIsSubmitting(true);
    const result = await updateSettings({ 
      app_pin: data.app_pin,
      auto_lock_enabled: autoLock 
    });
    setIsSubmitting(false);
    
    if (!result.error) {
      form.reset();
    }
  };

  const handleAutoLockChange = async (checked: boolean) => {
    setAutoLock(checked);
    await updateSettings({ auto_lock_enabled: checked });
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
          <h1 className="ml-2 text-lg font-semibold">Set PIN / Password</h1>
        </div>
      </header>

      <main className="p-4 max-w-lg mx-auto">
        <p className="text-sm text-muted-foreground mb-6">
          Only the warden can open the app — protects student data and prevents unauthorized access.
        </p>

        {settings?.app_pin && (
          <div className="bg-success/10 border border-success/20 rounded-lg p-4 mb-6">
            <p className="text-sm text-success font-medium">PIN is currently set</p>
            <p className="text-xs text-muted-foreground mt-1">Enter a new PIN below to change it</p>
          </div>
        )}

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="app_pin"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{settings?.app_pin ? 'New PIN' : 'Create PIN'}</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input 
                        type={showPin ? 'text' : 'password'} 
                        placeholder=""
                        maxLength={8}
                        {...field} 
                      />
                      <button
                        type="button"
                        onClick={() => setShowPin(!showPin)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                      >
                        {showPin ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="confirm_pin"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Confirm PIN</FormLabel>
                  <FormControl>
                    <Input 
                      type={showPin ? 'text' : 'password'} 
                      placeholder=""
                      maxLength={8}
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex items-center justify-between py-4 border-t border-b">
              <div>
                <Label htmlFor="auto-lock">Enable Auto-Lock</Label>
                <p className="text-sm text-muted-foreground">Lock app when minimized</p>
              </div>
              <Switch 
                id="auto-lock"
                checked={autoLock}
                onCheckedChange={handleAutoLockChange}
              />
            </div>

            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full gradient-primary text-primary-foreground"
            >
              {isSubmitting ? 'Saving...' : settings?.app_pin ? 'Change PIN' : 'Set PIN'}
            </Button>
          </form>
        </Form>
      </main>
    </div>
  );
}
