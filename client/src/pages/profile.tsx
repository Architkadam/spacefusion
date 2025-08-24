import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Ticket, Calendar, Receipt, Handshake } from "lucide-react";
import { Button } from "@/components/ui/button";
import VideoBackground from "@/components/layout/video-background";
import Header from "@/components/layout/header";
import { Booking } from "@shared/schema";

export default function Profile() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();

  const { data: bookings = [] } = useQuery<Booking[]>({
    queryKey: ["/api/bookings/user"],
    enabled: isAuthenticated,
    retry: false,
  });

  // Redirect to home if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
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
  }, [isAuthenticated, isLoading, toast]);

  if (isLoading) {
    return (
      <VideoBackground>
        <Header />
        <div className="container mx-auto px-4 py-12">
          <div className="max-w-2xl mx-auto">
            <div className="bg-space-dark/80 rounded-xl p-6 animate-pulse" data-testid="loading-skeleton">
              <div className="h-8 bg-space-purple/20 rounded mb-4"></div>
              <div className="h-16 bg-space-purple/20 rounded mb-4"></div>
              <div className="space-y-3">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="h-12 bg-space-purple/20 rounded"></div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </VideoBackground>
    );
  }

  if (!user) return null;

  const applyForPartnership = () => {
    toast({
      title: "Partnership Application",
      description: "Partnership application feature will be available soon!",
    });
  };

  return (
    <VideoBackground>
      <Header />
      
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-2xl mx-auto">
          <div className="bg-gradient-to-br from-space-dark/90 to-space-darker/90 rounded-xl border border-space-purple/30 backdrop-blur-sm">
            <div className="p-6">
              <h1 className="text-2xl font-bold text-space-cyan mb-6" data-testid="text-profile-title">Your Profile</h1>

              {/* User Info */}
              <div className="flex items-center space-x-4 mb-6">
                <img 
                  src={user.profileImageUrl || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=100"} 
                  alt="User Avatar" 
                  className="w-16 h-16 rounded-full object-cover"
                  data-testid="img-user-avatar"
                />
                <div>
                  <h2 className="text-xl font-semibold" data-testid="text-user-name">
                    {user.firstName && user.lastName ? `${user.firstName} ${user.lastName}` : user.email}
                  </h2>
                  <p className="text-gray-400" data-testid="text-member-since">
                    Member since {new Date(user.createdAt!).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                  </p>
                  {user.isAdmin && (
                    <span className="inline-block bg-red-500/20 text-red-400 px-2 py-1 rounded text-xs mt-1">
                      Admin
                    </span>
                  )}
                  {user.isPartner && (
                    <span className="inline-block bg-space-emerald/20 text-space-emerald px-2 py-1 rounded text-xs mt-1">
                      Partner
                    </span>
                  )}
                </div>
              </div>

              {/* Profile Options */}
              <div className="space-y-3">
                <div className="bg-space-dark/50 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Ticket className="text-space-purple" />
                      <span>Your Passes</span>
                    </div>
                    <span className="text-space-purple font-bold" data-testid="text-passes-count">
                      {bookings.filter(b => b.paymentStatus === 'completed').length}
                    </span>
                  </div>
                </div>
                
                <div className="bg-space-dark/50 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Calendar className="text-space-emerald" />
                      <span>Events Attended</span>
                    </div>
                    <span className="text-space-emerald font-bold" data-testid="text-events-attended">
                      {bookings.filter(b => b.paymentStatus === 'completed').length}
                    </span>
                  </div>
                </div>
                
                <div className="bg-space-dark/50 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Receipt className="text-space-cyan" />
                      <span>Payment History</span>
                    </div>
                    <span className="text-space-cyan font-bold" data-testid="text-total-spent">
                      ₹{bookings.reduce((total, booking) => 
                        booking.paymentStatus === 'completed' ? total + parseFloat(booking.totalAmount.toString()) : total, 0
                      )}
                    </span>
                  </div>
                </div>
                
                {!user.isPartner && (
                  <Button
                    onClick={applyForPartnership}
                    className="w-full gradient-space hover:shadow-lg transition-all duration-300 p-4"
                    data-testid="button-apply-partner"
                  >
                    <Handshake className="mr-3" />
                    <span className="font-semibold">Apply to be a Partner</span>
                  </Button>
                )}
              </div>

              {/* Recent Bookings */}
              {bookings.length > 0 && (
                <div className="mt-6">
                  <h3 className="text-lg font-semibold text-space-cyan mb-4">Recent Bookings</h3>
                  <div className="space-y-2" data-testid="bookings-list">
                    {bookings.slice(0, 3).map((booking) => (
                      <div key={booking.id} className="bg-space-dark/30 rounded-lg p-3 flex justify-between items-center">
                        <div>
                          <p className="font-medium">Event Booking</p>
                          <p className="text-sm text-gray-400">
                            {new Date(booking.createdAt!).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold">₹{booking.totalAmount}</p>
                          <span className={`text-xs px-2 py-1 rounded ${
                            booking.paymentStatus === 'completed' 
                              ? 'bg-green-500/20 text-green-400'
                              : booking.paymentStatus === 'pending'
                              ? 'bg-yellow-500/20 text-yellow-400'
                              : 'bg-red-500/20 text-red-400'
                          }`}>
                            {booking.paymentStatus}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </VideoBackground>
  );
}
