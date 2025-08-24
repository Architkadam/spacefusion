import { useQuery } from "@tanstack/react-query";
import { Calendar, MapPin, Play } from "lucide-react";
import VideoBackground from "@/components/layout/video-background";
import Header from "@/components/layout/header";
import { Event, EventMemory } from "@shared/schema";

export default function PastEvents() {
  const { data: pastEvents = [], isLoading } = useQuery<Event[]>({
    queryKey: ["/api/events/past"],
  });

  const { data: memoriesMap = {}, isLoading: memoriesLoading } = useQuery<Record<string, EventMemory[]>>({
    queryKey: ["/api/events", "memories"],
    queryFn: async () => {
      const memoriesData: Record<string, EventMemory[]> = {};
      
      // Fetch memories for each past event
      for (const event of pastEvents) {
        try {
          const response = await fetch(`/api/events/${event.id}/memories`);
          if (response.ok) {
            memoriesData[event.id] = await response.json();
          }
        } catch (error) {
          console.error(`Error fetching memories for event ${event.id}:`, error);
          memoriesData[event.id] = [];
        }
      }
      
      return memoriesData;
    },
    enabled: pastEvents.length > 0,
  });

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'concerts': return 'text-space-purple bg-space-purple/20';
      case 'comedy': return 'text-space-orange bg-space-orange/20';
      case 'houseparties': return 'text-space-emerald bg-space-emerald/20';
      case 'openmics': return 'text-space-cyan bg-space-cyan/20';
      case 'shows': return 'text-space-purple bg-space-purple/20';
      default: return 'text-space-purple bg-space-purple/20';
    }
  };

  return (
    <VideoBackground>
      <Header />
      
      <div className="container mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-6xl font-bold mb-6 text-gradient-space">
            Past Event Records
          </h1>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto">
            Relive the amazing moments from our previous events and see what you missed
          </p>
        </div>

        <section className="pb-12">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-space-dark/80 rounded-xl h-96 animate-pulse" data-testid={`skeleton-${i}`} />
              ))}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8" data-testid="past-events-grid">
                {pastEvents.map((event) => (
                  <div key={event.id} className="bg-space-dark/80 backdrop-blur-sm rounded-xl border border-space-purple/30 overflow-hidden hover:border-space-purple hover:shadow-xl hover:shadow-space-purple/20 transition-all duration-300"
                       data-testid={`card-past-event-${event.id}`}>
                    <img 
                      src={event.bannerUrl || "https://images.unsplash.com/photo-1540575467063-178a50c2df87?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=300"} 
                      alt={event.name}
                      className="w-full h-48 object-cover"
                      data-testid={`img-past-event-banner-${event.id}`}
                    />
                    <div className="p-6">
                      <h3 className="text-xl font-bold mb-2 text-space-cyan" data-testid={`text-past-event-name-${event.id}`}>
                        {event.name}
                      </h3>
                      <p className="text-gray-300 mb-3 flex items-center" data-testid={`text-past-event-location-${event.id}`}>
                        <MapPin className="text-space-orange mr-2 w-4 h-4" />
                        {event.location}
                      </p>
                      <p className="text-gray-400 mb-3 flex items-center" data-testid={`text-past-event-date-${event.id}`}>
                        <Calendar className="text-space-cyan mr-2 w-4 h-4" />
                        {formatDate(event.date)}
                      </p>
                      
                      <div className="flex justify-between items-center mb-4">
                        <div className={`rounded-lg px-3 py-1 inline-block ${getTypeColor(event.type)}`}>
                          <span className="text-sm font-medium capitalize" data-testid={`text-past-event-type-${event.id}`}>
                            {event.type.replace(/([A-Z])/g, ' $1').trim()}
                          </span>
                        </div>
                        <span className="text-space-emerald font-semibold" data-testid={`text-past-event-capacity-${event.id}`}>
                          {event.capacity} attended
                        </span>
                      </div>

                      {/* Event Memories */}
                      {!memoriesLoading && memoriesMap[event.id] && memoriesMap[event.id].length > 0 && (
                        <div className="mt-4" data-testid={`memories-section-${event.id}`}>
                          <h4 className="text-sm font-semibold text-space-purple mb-2 flex items-center">
                            <Play className="w-4 h-4 mr-1" />
                            Event Memories ({memoriesMap[event.id].length})
                          </h4>
                          <div className="grid grid-cols-3 gap-2">
                            {memoriesMap[event.id].slice(0, 3).map((memory) => (
                              <div key={memory.id} className="relative group cursor-pointer" data-testid={`memory-${memory.id}`}>
                                {memory.mediaType === 'video' ? (
                                  <video 
                                    src={memory.mediaUrl}
                                    className="w-full h-16 object-cover rounded"
                                    muted
                                  />
                                ) : (
                                  <img 
                                    src={memory.mediaUrl}
                                    alt="Event memory"
                                    className="w-full h-16 object-cover rounded"
                                  />
                                )}
                                {memory.mediaType === 'video' && (
                                  <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-30 rounded">
                                    <Play className="w-4 h-4 text-white" />
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                          {memoriesMap[event.id].length > 3 && (
                            <p className="text-xs text-gray-500 mt-1">
                              +{memoriesMap[event.id].length - 3} more memories
                            </p>
                          )}
                        </div>
                      )}

                      {/* Description */}
                      <div className="mt-4 pt-4 border-t border-space-purple/20">
                        <p className="text-gray-400 text-sm line-clamp-3" data-testid={`text-past-event-description-${event.id}`}>
                          {event.description}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              {pastEvents.length === 0 && (
                <div className="text-center py-12" data-testid="no-past-events-message">
                  <Calendar className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                  <p className="text-gray-400 text-lg">No past events to display yet.</p>
                  <p className="text-gray-500 text-sm mt-2">Check back after some events have been completed!</p>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </VideoBackground>
  );
}
