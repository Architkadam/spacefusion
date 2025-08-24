import { Button } from "@/components/ui/button";
import VideoBackground from "@/components/layout/video-background";
import Header from "@/components/layout/header";

export default function Landing() {
  return (
    <VideoBackground>
      <Header />
      
      <main className="container mx-auto px-4 py-12 text-center min-h-screen flex flex-col justify-center">
        <h1 className="text-5xl md:text-7xl font-bold mb-6 text-gradient-space">
          Discover Amazing Events
        </h1>
        <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
          Join SpaceFusion and experience the most exciting events in your area. From concerts to comedy shows, we've got it all.
        </p>
        
        <div className="space-y-4">
          <Button
            onClick={() => window.location.href = "/api/login"}
            className="gradient-space px-8 py-3 text-lg font-semibold hover:shadow-lg hover:shadow-space-purple/50 transition-all duration-300"
            data-testid="button-login"
          >
            Get Started
          </Button>
          
          <p className="text-gray-400 text-sm">
            Sign in to discover events, book passes, and connect with your community
          </p>
        </div>
      </main>
    </VideoBackground>
  );
}
