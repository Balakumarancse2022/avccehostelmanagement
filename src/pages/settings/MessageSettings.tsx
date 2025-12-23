import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Info } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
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

const messageSchema = z.object({
  checkin_message_template: z.string().min(1, 'Check-in message is required'),
  checkout_message_template: z.string().min(1, 'Check-out message is required'),
});

type MessageFormData = z.infer<typeof messageSchema>;

export default function MessageSettings() {
  const navigate = useNavigate();
  const { settings, updateSettings, loading } = useSettings();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [whatsappEnabled, setWhatsappEnabled] = useState(true);

  const form = useForm<MessageFormData>({
    resolver: zodResolver(messageSchema),
    defaultValues: {
      checkin_message_template: '',
      checkout_message_template: '',
    },
  });

  useEffect(() => {
    if (settings) {
      form.reset({
        checkin_message_template: settings.checkin_message_template,
        checkout_message_template: settings.checkout_message_template,
      });
      setWhatsappEnabled(settings.whatsapp_notifications_enabled);
    }
  }, [settings, form]);

  const handleSubmit = async (data: MessageFormData) => {
    setIsSubmitting(true);
    await updateSettings({
      ...data,
      whatsapp_notifications_enabled: whatsappEnabled
    });
    setIsSubmitting(false);
  };

  const handleWhatsappChange = async (checked: boolean) => {
    setWhatsappEnabled(checked);
    await updateSettings({ whatsapp_notifications_enabled: checked });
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
          <h1 className="ml-2 text-lg font-semibold">Message Settings</h1>
        </div>
      </header>

      <main className="p-4 max-w-lg mx-auto">
        <p className="text-sm text-muted-foreground mb-4">
          Controls how parents will receive messages through WhatsApp.
        </p>

        <div className="bg-muted/50 rounded-lg p-3 mb-6 flex items-start gap-2">
          <Info className="h-4 w-4 text-muted-foreground mt-0.5" />
          <div className="text-xs text-muted-foreground">
            <p className="font-medium">Available placeholders:</p>
            <p>{'{student_name}'} - Student's name</p>
            <p>{'{time}'} - Current date and time</p>
          </div>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="checkin_message_template"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Check-In Message Template (Tamil)</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder=""
                      className="resize-none min-h-[100px]"
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="checkout_message_template"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Check-Out Message Template (Tamil)</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder=""
                      className="resize-none min-h-[100px]"
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex items-center justify-between py-4 border-t border-b">
              <div>
                <Label htmlFor="whatsapp-enabled">WhatsApp Notifications</Label>
                <p className="text-sm text-muted-foreground">Send messages via WhatsApp</p>
              </div>
              <Switch 
                id="whatsapp-enabled"
                checked={whatsappEnabled}
                onCheckedChange={handleWhatsappChange}
              />
            </div>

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
