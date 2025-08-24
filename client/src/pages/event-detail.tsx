import { useParams } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { MapPin, Calendar, Clock, Users, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import VideoBackground from "@/components/layout/video-background";
import Header from "@/components/layout/header";
import { Event } from "@shared/schema";

export default function EventDetail() {
  const params = useParams();
  const eventId = params.id;
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: event, isLoading } = useQuery<Event>({
    queryKey: ["/api/events", eventId],
    enabled: !!eventId
  });

  const bookingMutation = useMutation({
    mutationFn: async (bookingData: { eventId: string; passes: number; totalAmount: number }) => {
      return apiRequest("POST", "/api/bookings", bookingData);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Booking created successfully! Proceed with payment.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/events"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error as Error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to create booking. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleBooking = () => {
    if (!event || !isAuthenticated) return;

    bookingMutation.mutate({
      eventId: event.id,
      passes: 1,
      totalAmount: parseFloat(event.price.toString())
    });
  };

  const openMap = () => {
    if (event) {
      const encodedLocation = encodeURIComponent(event.location);
      window.open(`https://maps.google.com/maps?q=${encodedLocation}`, '_blank');
    }
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (isLoading) {
    return (
      <VideoBackground>
        <Header />
        <div className="container mx-auto px-4 py-12">
          <div className="max-w-4xl mx-auto">
            <div className="bg-space-dark/80 rounded-xl p-6 animate-pulse" data-testid="loading-skeleton">
              <div className="h-8 bg-space-purple/20 rounded mb-4"></div>
              <div className="h-64 bg-space-purple/20 rounded mb-4"></div>
              <div className="h-4 bg-space-purple/20 rounded mb-2"></div>
              <div className="h-4 bg-space-purple/20 rounded w-3/4"></div>
            </div>
          </div>
        </div>
      </VideoBackground>
    );
  }

  if (!event) {
    return (
      <VideoBackground>
        <Header />
        <div className="container mx-auto px-4 py-12">
          <div className="text-center" data-testid="event-not-found">
            <h1 className="text-2xl font-bold text-space-cyan mb-4">Event Not Found</h1>
            <p className="text-gray-400">The event you're looking for doesn't exist or has been removed.</p>
          </div>
        </div>
      </VideoBackground>
    );
  }

  return (
    <VideoBackground>
      <Header />
      
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <div className="bg-gradient-to-br from-space-dark/90 to-space-darker/90 rounded-xl border border-space-purple/30 overflow-hidden backdrop-blur-sm">
            <div className="p-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  {/* Event Flyer/Banner */}
                  <img 
                    src={event.flyerUrl || event.bannerUrl || "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"} 
                    alt={event.name}
                    className="w-full rounded-lg mb-4"
                    data-testid="img-event-flyer"
                  />
                  
                  {/* Event Description */}
                  <div className="bg-space-purple/10 rounded-lg p-4">
                    <h3 className="text-lg font-semibold mb-3 text-space-purple">Event Description</h3>
                    <p className="text-gray-300" data-testid="text-event-description">
                      {event.description}
                    </p>
                  </div>
                </div>

                <div className="space-y-6">
                  {/* Event Title */}
                  <h1 className="text-3xl font-bold text-space-cyan" data-testid="text-event-title">
                    {event.name}
                  </h1>

                  {/* Pass Information */}
                  <div className="bg-space-dark/50 rounded-lg p-4">
                    <h3 className="text-lg font-semibold mb-3 text-space-emerald">Pass Information</h3>
                    <div className="flex justify-between items-center mb-2">
                      <span>Total Capacity:</span>
                      <span className="text-space-emerald font-bold" data-testid="text-event-capacity">
                        {event.capacity} passes
                      </span>
                    </div>
                    <div className="flex justify-between items-center mb-4">
                      <span>Price per Pass:</span>
                      <span className="text-space-purple font-bold text-xl" data-testid="text-event-price">
                        ₹{event.price}
                      </span>
                    </div>
                    {isAuthenticated ? (
                      <Button
                        onClick={handleBooking}
                        disabled={bookingMutation.isPending}
                        className="w-full gradient-space py-3 rounded-lg font-semibold text-white hover:shadow-lg hover:shadow-space-purple/50 transition-all duration-300"
                        data-testid="button-book-pass"
                      >
                        {bookingMutation.isPending ? "Booking..." : "Book Pass Now"}
                      </Button>
                    ) : (
                      <Button
                        onClick={() => window.location.href = "/api/login"}
                        className="w-full gradient-space py-3 rounded-lg font-semibold text-white hover:shadow-lg hover:shadow-space-purple/50 transition-all duration-300"
                        data-testid="button-login-to-book"
                      >
                        Login to Book Pass
                      </Button>
                    )}
                  </div>

                  {/* Location Information */}
                  <div className="bg-space-dark/50 rounded-lg p-4">
                    <h3 className="text-lg font-semibold mb-3 text-space-orange">Location</h3>
                    <div className="flex items-center space-x-2 mb-3">
                      <MapPin className="text-space-orange w-5 h-5" />
                      <span data-testid="text-event-location">{event.location}</span>
                    </div>
                    <Button
                      onClick={openMap}
                      variant="outline"
                      className="border-space-orange text-space-orange hover:bg-space-orange hover:text-white"
                      data-testid="button-open-map"
                    >
                      <ExternalLink className="mr-2 w-4 h-4" />
                      Open in Maps
                    </Button>
                  </div>

                  {/* Event Details */}
                  <div className="bg-space-dark/50 rounded-lg p-4">
                    <h3 className="text-lg font-semibold mb-3 text-space-cyan">Event Details</h3>
                    <div className="space-y-3">
                      <div className="flex items-center space-x-3">
                        <Calendar className="text-space-cyan w-5 h-5" />
                        <div>
                          <span className="text-gray-400">Date: </span>
                          <span data-testid="text-event-date">{formatDate(event.date)}</span>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <Clock className="text-space-cyan w-5 h-5" />
                        <div>
                          <span className="text-gray-400">Time: </span>
                          <span data-testid="text-event-time">{event.time}</span>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <Users className="text-space-cyan w-5 h-5" />
                        <div>
                          <span className="text-gray-400">Age Limit: </span>
                          <span data-testid="text-event-age-limit">{event.ageLimit}</span>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <div className="w-5 h-5 rounded bg-space-purple"></div>
                        <div>
                          <span className="text-gray-400">Category: </span>
                          <span className="text-space-purple capitalize" data-testid="text-event-category">
                            {event.type.replace(/([A-Z])/g, ' $1').trim()}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </VideoBackground>
  );
}
