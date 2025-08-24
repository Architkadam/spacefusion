import { useState } from "react";
import { Menu, X } from "lucide-react";
import Navigation from "./navigation";

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <>
      <header className="relative z-50 px-4 py-4">
        <div className="container mx-auto flex items-center justify-between">
          {/* Company Logo */}
          <div className="flex items-center space-x-3">
            <img 
              src="https://images.unsplash.com/photo-1614680376739-414d95ff43df?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=100&h=100" 
              alt="SpaceFusion Logo" 
              className="w-12 h-12 rounded-lg"
              data-testid="company-logo"
            />
            <h1 className="text-2xl font-bold text-space-purple">SpaceFusion</h1>
          </div>

          {/* Menu Button */}
          <button 
            onClick={() => setIsMenuOpen(true)}
            className="text-white hover:text-space-purple transition-colors duration-300"
            data-testid="button-menu"
          >
            <Menu className="text-xl" />
            <span className="ml-1 text-xs">•••</span>
          </button>
        </div>
      </header>

      {/* Navigation Menu */}
      <Navigation isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} />
    </>
  );
}
