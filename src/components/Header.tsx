import { Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import SideMenu from './SideMenu';
import collegeLogo from '@/assets/college-logo.jpeg';

interface HeaderProps {
  title?: string;
}

export default function Header({ title = 'Hostel Management' }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 bg-primary border-b border-primary/20">
      <div className="flex items-center justify-between h-16 px-4">
        <div className="flex items-center gap-3">
          <img 
            src={collegeLogo} 
            alt="College Logo" 
            className="h-10 w-10 rounded-full object-cover"
          />
          <h1 className="text-lg font-semibold text-primary-foreground">{title}</h1>
        </div>
        
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="text-primary-foreground hover:bg-primary-foreground/10">
              <Menu className="h-6 w-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-80 p-0">
            <SideMenu />
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
