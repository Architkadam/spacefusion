import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import VideoBackground from "@/components/layout/video-background";
import Header from "@/components/layout/header";
import EventCard from "@/components/events/event-card";
import EventFilters from "@/components/events/event-filters";
import { Event } from "@shared/schema";

export default function AllEvents() {
  const [locationFilter, setLocationFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");

  const { data: events = [], isLoading } = useQuery<Event[]>({
    queryKey: ["/api/events", locationFilter, typeFilter, "all"],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (locationFilter && locationFilter !== 'all') params.append('location', locationFilter);
      if (typeFilter && typeFilter !== 'all') params.append('type', typeFilter);
      // Don't filter by location for "All Events" page
      
      const response = await fetch(`/api/events?${params}`);
      return response.json();
    }
  });

  return (
    <VideoBackground>
      <Header />
      
      <div className="container mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-6xl font-bold mb-6 text-gradient-space">
            All Events
          </h1>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto">
            Browse all upcoming events across all locations and categories
          </p>
        </div>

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
              {[...Array(9)].map((_, i) => (
                <div key={i} className="bg-space-dark/80 rounded-xl h-64 animate-pulse" data-testid={`skeleton-${i}`} />
              ))}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8" data-testid="all-events-grid">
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
      </div>
    </VideoBackground>
  );
}
