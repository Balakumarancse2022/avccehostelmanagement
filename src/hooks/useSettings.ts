import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

export interface Profile {
  id: string;
  name: string;
  mobile_number: string | null;
  gender: string | null;
  institution_name: string | null;
  avatar_url: string | null;
}

export interface HostelSettings {
  id: string;
  hostel_name: string | null;
  warden_contact: string | null;
  hostel_address: string | null;
  app_pin: string | null;
  auto_lock_enabled: boolean;
  checkin_message_template: string;
  checkout_message_template: string;
  whatsapp_notifications_enabled: boolean;
}

export function useSettings() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [settings, setSettings] = useState<HostelSettings | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    if (!user) return;

    setLoading(true);
    try {
      const [profileRes, settingsRes] = await Promise.all([
        supabase.from('profiles').select('*').eq('user_id', user.id).maybeSingle(),
        supabase.from('hostel_settings').select('*').eq('user_id', user.id).maybeSingle()
      ]);

      if (profileRes.error) throw profileRes.error;
      if (settingsRes.error) throw settingsRes.error;

      setProfile(profileRes.data);
      setSettings(settingsRes.data);
    } catch (error) {
      console.error('Error fetching settings:', error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const updateProfile = async (data: Partial<Profile>) => {
    if (!user) return { error: new Error('Not authenticated') };

    try {
      const { error } = await supabase
        .from('profiles')
        .update(data)
        .eq('user_id', user.id);

      if (error) throw error;

      toast({
        title: 'Success',
        description: 'Profile updated successfully'
      });

      fetchData();
      return { error: null };
    } catch (error) {
      console.error('Error updating profile:', error);
      toast({
        title: 'Error',
        description: 'Failed to update profile',
        variant: 'destructive'
      });
      return { error: error as Error };
    }
  };

  const updateSettings = async (data: Partial<HostelSettings>) => {
    if (!user) return { error: new Error('Not authenticated') };

    try {
      const { error } = await supabase
        .from('hostel_settings')
        .update(data)
        .eq('user_id', user.id);

      if (error) throw error;

      toast({
        title: 'Success',
        description: 'Settings updated successfully'
      });

      fetchData();
      return { error: null };
    } catch (error) {
      console.error('Error updating settings:', error);
      toast({
        title: 'Error',
        description: 'Failed to update settings',
        variant: 'destructive'
      });
      return { error: error as Error };
    }
  };

  const clearLogs = async () => {
    if (!user) return { error: new Error('Not authenticated') };

    try {
      const { error } = await supabase
        .from('attendance_logs')
        .delete()
        .eq('user_id', user.id);

      if (error) throw error;

      toast({
        title: 'Success',
        description: 'Attendance logs cleared'
      });

      return { error: null };
    } catch (error) {
      console.error('Error clearing logs:', error);
      toast({
        title: 'Error',
        description: 'Failed to clear logs',
        variant: 'destructive'
      });
      return { error: error as Error };
    }
  };

  return {
    profile,
    settings,
    loading,
    updateProfile,
    updateSettings,
    clearLogs,
    refetch: fetchData
  };
}
