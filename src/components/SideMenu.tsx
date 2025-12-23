import { useNavigate } from 'react-router-dom';
import { Settings, User, LogOut, Moon, Sun } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { useSettings } from '@/hooks/useSettings';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { SheetClose } from '@/components/ui/sheet';

export default function SideMenu() {
  const navigate = useNavigate();
  const { signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { profile } = useSettings();

  const handleLogout = async () => {
    await signOut();
    navigate('/auth');
  };

  const menuItems = [
    {
      icon: User,
      label: 'My Profile',
      onClick: () => navigate('/profile')
    },
    {
      icon: Settings,
      label: 'Settings',
      onClick: () => navigate('/settings')
    }
  ];

  return (
    <div className="flex flex-col h-full bg-card">
      <div className="p-6 gradient-primary">
        <div className="flex items-center gap-4">
          <Avatar className="h-16 w-16 border-2 border-primary-foreground/30">
            <AvatarImage src={profile?.avatar_url || ''} />
            <AvatarFallback className="bg-primary-foreground/20 text-primary-foreground text-xl">
              {profile?.name?.charAt(0)?.toUpperCase() || 'W'}
            </AvatarFallback>
          </Avatar>
          <div className="text-primary-foreground">
            <h3 className="font-semibold text-lg">{profile?.name || 'Warden'}</h3>
            <p className="text-sm opacity-80">{profile?.institution_name || 'Institution'}</p>
          </div>
        </div>
      </div>

      <div className="flex-1 py-4">
        {menuItems.map((item, index) => (
          <SheetClose asChild key={index}>
            <button
              onClick={item.onClick}
              className="w-full flex items-center gap-4 px-6 py-3 text-foreground hover:bg-muted transition-colors"
            >
              <item.icon className="h-5 w-5 text-muted-foreground" />
              <span>{item.label}</span>
            </button>
          </SheetClose>
        ))}

        <Separator className="my-4" />

        <div className="px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            {theme === 'dark' ? (
              <Moon className="h-5 w-5 text-muted-foreground" />
            ) : (
              <Sun className="h-5 w-5 text-muted-foreground" />
            )}
            <span className="text-foreground">Dark Mode</span>
          </div>
          <Switch checked={theme === 'dark'} onCheckedChange={toggleTheme} />
        </div>

        <Separator className="my-4" />

        <SheetClose asChild>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-4 px-6 py-3 text-destructive hover:bg-destructive/10 transition-colors"
          >
            <LogOut className="h-5 w-5" />
            <span>Logout</span>
          </button>
        </SheetClose>
      </div>
    </div>
  );
}
