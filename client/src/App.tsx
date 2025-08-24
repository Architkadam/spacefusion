import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import Home from "@/pages/home";
import EventDetail from "@/pages/event-detail";
import Profile from "@/pages/profile";
import Admin from "@/pages/admin";
import AllEvents from "@/pages/all-events";
import PastEvents from "@/pages/past-events";
import RegisterEvent from "@/pages/register-event";
import About from "@/pages/about";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Switch>
      {/* Public routes available to everyone */}
      <Route path="/about" component={About} />
      <Route path="/all-events" component={AllEvents} />
      <Route path="/events/:id" component={EventDetail} />
      
      {/* Home route - different for authenticated vs non-authenticated */}
      {isLoading || !isAuthenticated ? (
        <Route path="/" component={Landing} />
      ) : (
        <Route path="/" component={Home} />
      )}
      
      {/* Protected routes - only for authenticated users */}
      {isAuthenticated && (
        <>
          <Route path="/profile" component={Profile} />
          <Route path="/admin" component={Admin} />
          <Route path="/past-events" component={PastEvents} />
          <Route path="/register-event" component={RegisterEvent} />
        </>
      )}
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="dark">
          <Toaster />
          <Router />
        </div>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
