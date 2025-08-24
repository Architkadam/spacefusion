import { Link } from "wouter";
import { X, User, Calendar, History, Plus, Info, Settings } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

interface NavigationProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function Navigation({ isOpen, onClose }: NavigationProps) {
  const { user } = useAuth();

  if (!isOpen) return null;

  const handleLinkClick = () => {
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-80 backdrop-blur-sm">
      <div className="absolute right-0 top-0 h-full w-80 bg-gradient-to-br from-space-dark to-space-darker border-l border-space-purple/30 p-6">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-xl font-semibold text-space-purple">Menu</h2>
          <button 
            onClick={onClose}
            className="text-white hover:text-space-purple transition-colors"
            data-testid="button-close-menu"
          >
            <X className="text-xl" />
          </button>
        </div>

        <nav className="space-y-4">
          <Link href="/profile" onClick={handleLinkClick}>
            <div className="flex items-center space-x-3 p-3 rounded-lg hover:bg-space-purple/20 transition-colors group cursor-pointer"
               data-testid="link-profile">
              <User className="text-space-cyan group-hover:text-white" />
              <span className="font-medium">Your Profile</span>
            </div>
          </Link>
          
          <Link href="/all-events" onClick={handleLinkClick}>
            <div className="flex items-center space-x-3 p-3 rounded-lg hover:bg-space-purple/20 transition-colors group cursor-pointer"
               data-testid="link-all-events">
              <Calendar className="text-space-emerald group-hover:text-white" />
              <span className="font-medium">All Events</span>
            </div>
          </Link>
          
          <Link href="/past-events" onClick={handleLinkClick}>
            <div className="flex items-center space-x-3 p-3 rounded-lg hover:bg-space-purple/20 transition-colors group cursor-pointer"
               data-testid="link-past-events">
              <History className="text-space-orange group-hover:text-white" />
              <span className="font-medium">Past Event Records</span>
            </div>
          </Link>
          
          <Link href="/register-event" onClick={handleLinkClick}>
            <div className="flex items-center space-x-3 p-3 rounded-lg hover:bg-space-purple/20 transition-colors group cursor-pointer"
               data-testid="link-register-event">
              <Plus className="text-space-purple group-hover:text-white" />
              <span className="font-medium">Register Your Event</span>
            </div>
          </Link>
          
          <Link href="/about" onClick={handleLinkClick}>
            <div className="flex items-center space-x-3 p-3 rounded-lg hover:bg-space-purple/20 transition-colors group cursor-pointer"
               data-testid="link-about">
              <Info className="text-space-cyan group-hover:text-white" />
              <span className="font-medium">About SpaceFusion</span>
            </div>
          </Link>
          
          {user?.isAdmin && (
            <Link href="/admin" onClick={handleLinkClick}>
              <div className="flex items-center space-x-3 p-3 rounded-lg hover:bg-space-purple/20 transition-colors group cursor-pointer"
                 data-testid="link-admin">
                <Settings className="text-red-400 group-hover:text-white" />
                <span className="font-medium">Admin Dashboard</span>
              </div>
            </Link>
          )}
        </nav>
      </div>
    </div>
  );
}
