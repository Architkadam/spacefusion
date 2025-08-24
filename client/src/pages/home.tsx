import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import VideoBackground from "@/components/layout/video-background";
import Header from "@/components/layout/header";
import EventCard from "@/components/events/event-card";
import EventFilters from "@/components/events/event-filters";
import Chatbot from "@/components/chat/chatbot";
import { Event } from "@shared/schema";

export default function Home() {
  const [locationFilter, setLocationFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [locationEnabled, setLocationEnabled] = useState(false);
  const [userLocation, setUserLocation] = useState<{latitude: number, longitude: number} | null>(null);

  const { data: events = [], isLoading } = useQuery<Event[]>({
    queryKey: ["/api/events", locationFilter, typeFilter],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (locationFilter && locationFilter !== 'all') params.append('location', locationFilter);
      if (typeFilter && typeFilter !== 'all') params.append('type', typeFilter);
      
      const response = await fetch(`/api/events?${params}`);
      return response.json();
    }
  });

  const requestLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          });
          setLocationEnabled(true);
          setLocationFilter("nearby");
        },
        (error) => {
          console.error("Location error:", error);
        }
      );
    }
  };

  return (
    <VideoBackground>
      <Header />
      
      <main className="container mx-auto px-4 py-12">
        {/* Hero Section */}
        <section className="text-center mb-12">
          <h1 className="text-5xl md:text-7xl font-bold mb-6 text-gradient-space">
            Discover Amazing Events
          </h1>
          <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
            Find and attend the most exciting events in your area. From concerts to comedy shows, we've got it all.
          </p>
          
          {/* Location Access Request */}
          <div className="mb-8">
            <Button
              onClick={requestLocation}
              disabled={locationEnabled}
              className={`px-8 py-3 rounded-full font-semibold text-white transition-all duration-300 ${
                locationEnabled 
                  ? 'bg-space-emerald hover:bg-space-emerald/80' 
                  : 'gradient-space hover:shadow-lg hover:shadow-space-purple/50'
              }`}
              data-testid="button-location"
            >
              <MapPin className="mr-2 w-5 h-5" />
              {locationEnabled ? "Location Enabled" : "Enable Location for Nearby Events"}
            </Button>
          </div>
        </section>

        {/* Event Filters */}
        <EventFilters
          locationFilter={locationFilter}
          typeFilter={typeFilter}
          onLocationChange={setLocationFilter}
          onTypeChange={setTypeFilter}
        />

        {/* Event Listings */}
        <section className="pb-12">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-space-dark/80 rounded-xl h-64 animate-pulse" data-testid={`skeleton-${i}`} />
              ))}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8" data-testid="events-grid">
                {events.map((event) => (
                  <EventCard key={event.id} event={event} />
                ))}
              </div>
              
              {events.length === 0 && (
                <div className="text-center py-12" data-testid="no-events-message">
                  <p className="text-gray-400 text-lg">No events found matching your criteria.</p>
                  <p className="text-gray-500 text-sm mt-2">Try adjusting your filters or check back later.</p>
                </div>
              )}
            </>
          )}
        </section>
      </main>

      <Chatbot />
    </VideoBackground>
  );
}
