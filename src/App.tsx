import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import AddStudent from "./pages/AddStudent";
import EditStudent from "./pages/EditStudent";
import StudentProfile from "./pages/StudentProfile";
import Profile from "./pages/Profile";
import Settings from "./pages/Settings";
import HostelSettings from "./pages/settings/HostelSettings";
import PinSettings from "./pages/settings/PinSettings";
import MessageSettings from "./pages/settings/MessageSettings";
import StudentDataSettings from "./pages/settings/StudentDataSettings";
import ActivitySettings from "./pages/settings/ActivitySettings";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/student/add" element={<AddStudent />} />
              <Route path="/student/edit/:id" element={<EditStudent />} />
              <Route path="/student/:id" element={<StudentProfile />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/settings/hostel" element={<HostelSettings />} />
              <Route path="/settings/pin" element={<PinSettings />} />
              <Route path="/settings/message" element={<MessageSettings />} />
              <Route path="/settings/student" element={<StudentDataSettings />} />
              <Route path="/settings/activity" element={<ActivitySettings />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </AuthProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
