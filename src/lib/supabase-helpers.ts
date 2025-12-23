import { supabase } from "@/integrations/supabase/client";

export async function uploadAvatar(file: File, visibleUserId: string, type: 'warden' | 'student'): Promise<string | null> {
  try {
    // Get the authenticated user's ID for the storage path
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      console.error('User not authenticated');
      return null;
    }

    const fileExt = file.name.split('.').pop() || 'jpg';
    // Use auth user id as the folder name for RLS policy compliance
    const fileName = `${user.id}/${type}_${visibleUserId}_${Date.now()}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from('avatars')
      .upload(fileName, file, { 
        upsert: true,
        contentType: file.type || 'image/jpeg'
      });

    if (uploadError) {
      console.error('Upload error:', uploadError);
      return null;
    }

    const { data } = supabase.storage.from('avatars').getPublicUrl(fileName);
    return data.publicUrl;
  } catch (error) {
    console.error('Upload error:', error);
    return null;
  }
}

export function formatDateTime(date: Date): string {
  return new Intl.DateTimeFormat('ta-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  }).format(date);
}

export function generateWhatsAppUrl(phoneNumber: string, message: string): string {
  const cleanNumber = phoneNumber.replace(/\D/g, '');
  const formattedNumber = cleanNumber.startsWith('91') ? cleanNumber : `91${cleanNumber}`;
  const encodedMessage = encodeURIComponent(message);
  return `https://wa.me/${formattedNumber}?text=${encodedMessage}`;
}

export function generateCheckInMessage(studentName: string, template: string): string {
  const time = formatDateTime(new Date());
  return template
    .replace('{student_name}', studentName)
    .replace('{time}', time);
}

export function generateCheckOutMessage(studentName: string, template: string): string {
  const time = formatDateTime(new Date());
  return template
    .replace('{student_name}', studentName)
    .replace('{time}', time);
}
