import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import { Plus, Check, Trash, MessageCircle, DollarSign, Images, Edit, ShieldQuestion } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import VideoBackground from "@/components/layout/video-background";
import Header from "@/components/layout/header";
import { Event, ChatLog } from "@shared/schema";

export default function Admin() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: pendingEvents = [] } = useQuery<Event[]>({
    queryKey: ["/api/admin/events/pending"],
    enabled: isAuthenticated && !!user?.isAdmin,
  });

  const { data: chatLogs = [] } = useQuery<ChatLog[]>({
    queryKey: ["/api/admin/chats"],
    enabled: isAuthenticated && !!user?.isAdmin,
  });

  const approveEventMutation = useMutation({
    mutationFn: async (eventId: string) => {
      return apiRequest("PATCH", `/api/events/${eventId}/approve`, {});
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Event approved successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/events/pending"] });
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
        description: "Failed to approve event",
        variant: "destructive",
      });
    },
  });

  const deleteEventMutation = useMutation({
    mutationFn: async (eventId: string) => {
      return apiRequest("DELETE", `/api/events/${eventId}`, {});
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Event deleted successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/events/pending"] });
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
        description: "Failed to delete event",
        variant: "destructive",
      });
    },
  });

  // Redirect if not admin
  useEffect(() => {
    if (!isLoading && (!isAuthenticated || !user?.isAdmin)) {
      toast({
        title: "Access Denied",
        description: "Admin access required",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/";
      }, 1000);
      return;
    }
  }, [isAuthenticated, isLoading, user?.isAdmin, toast]);

  if (isLoading) {
    return (
      <VideoBackground>
        <Header />
        <div className="container mx-auto px-4 py-12">
          <div className="max-w-6xl mx-auto">
            <div className="bg-space-dark/80 rounded-xl p-6 animate-pulse" data-testid="loading-skeleton">
              <div className="h-8 bg-red-500/20 rounded mb-6"></div>
              <div className="grid grid-cols-4 gap-4">
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="h-24 bg-red-500/20 rounded"></div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </VideoBackground>
    );
  }

  if (!user || !user.isAdmin) return null;

  return (
    <VideoBackground>
      <Header />
      
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-6xl mx-auto">
          <div className="bg-gradient-to-br from-space-dark/90 to-space-darker/90 rounded-xl border border-red-500/30 backdrop-blur-sm">
            <div className="p-6">
              <h1 className="text-2xl font-bold text-red-400 mb-6" data-testid="text-admin-title">
                Admin Dashboard
              </h1>

              <Tabs defaultValue="overview" className="space-y-6">
                <TabsList className="grid w-full grid-cols-4 bg-space-dark/50">
                  <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
                  <TabsTrigger value="events" data-testid="tab-events">Events</TabsTrigger>
                  <TabsTrigger value="chats" data-testid="tab-chats">AI Chats</TabsTrigger>
                  <TabsTrigger value="settings" data-testid="tab-settings">Settings</TabsTrigger>
                </TabsList>

                <TabsContent value="overview">
                  {/* Admin Navigation Grid */}
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-6">
                    <Button
                      variant="outline"
                      className="h-24 flex flex-col items-center justify-center bg-red-500/20 border-red-500/30 hover:bg-red-500/30"
                      onClick={() => window.location.href = "/register-event"}
                      data-testid="button-add-event"
                    >
                      <Plus className="text-red-400 mb-2" size={24} />
                      <span className="text-sm font-medium">Add Event</span>
                    </Button>
                    
                    <div className="bg-yellow-500/20 border border-yellow-500/30 rounded-lg p-4 text-center">
                      <Check className="text-yellow-400 mx-auto mb-2" size={24} />
                      <p className="text-sm font-medium">Pending Events</p>
                      <p className="text-xl font-bold text-yellow-400" data-testid="text-pending-count">
                        {pendingEvents.length}
                      </p>
                    </div>
                    
                    <div className="bg-blue-500/20 border border-blue-500/30 rounded-lg p-4 text-center">
                      <MessageCircle className="text-blue-400 mx-auto mb-2" size={24} />
                      <p className="text-sm font-medium">AI Chats</p>
                      <p className="text-xl font-bold text-blue-400" data-testid="text-chats-count">
                        {chatLogs.length}
                      </p>
                    </div>
                    
                    <div className="bg-green-500/20 border border-green-500/30 rounded-lg p-4 text-center">
                      <DollarSign className="text-green-400 mx-auto mb-2" size={24} />
                      <p className="text-sm font-medium">Revenue</p>
                      <p className="text-xl font-bold text-green-400">₹45,230</p>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="events">
                  <div className="space-y-6">
                    <h3 className="text-lg font-semibold text-space-cyan">Pending Events for Approval</h3>
                    
                    {pendingEvents.length === 0 ? (
                      <div className="text-center py-8" data-testid="no-pending-events">
                        <p className="text-gray-400">No pending events for approval</p>
                      </div>
                    ) : (
                      <div className="space-y-4" data-testid="pending-events-list">
                        {pendingEvents.map((event) => (
                          <div key={event.id} className="bg-space-dark/50 rounded-lg p-4 flex justify-between items-center">
                            <div>
                              <h4 className="font-semibold text-white">{event.name}</h4>
                              <p className="text-gray-400 text-sm">{event.location}</p>
                              <p className="text-gray-400 text-sm">
                                {new Date(event.date).toLocaleDateString()} • ₹{event.price}
                              </p>
                            </div>
                            <div className="flex space-x-2">
                              <Button
                                size="sm"
                                onClick={() => approveEventMutation.mutate(event.id)}
                                disabled={approveEventMutation.isPending}
                                className="bg-green-500 hover:bg-green-600"
                                data-testid={`button-approve-${event.id}`}
                              >
                                <Check className="w-4 h-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => deleteEventMutation.mutate(event.id)}
                                disabled={deleteEventMutation.isPending}
                                data-testid={`button-delete-${event.id}`}
                              >
                                <Trash className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="chats">
                  <div className="space-y-6">
                    <h3 className="text-lg font-semibold text-space-cyan">AI Chat Logs</h3>
                    
                    {chatLogs.length === 0 ? (
                      <div className="text-center py-8" data-testid="no-chat-logs">
                        <p className="text-gray-400">No chat logs available</p>
                      </div>
                    ) : (
                      <div className="space-y-4 max-h-96 overflow-y-auto" data-testid="chat-logs-list">
                        {chatLogs.slice(0, 10).map((chat) => (
                          <div key={chat.id} className="bg-space-dark/50 rounded-lg p-4">
                            <div className="mb-2">
                              <span className="text-space-cyan font-semibold">User: </span>
                              <span className="text-gray-300">{chat.message}</span>
                            </div>
                            <div className="mb-2">
                              <span className="text-space-purple font-semibold">AI: </span>
                              <span className="text-gray-300">{chat.response}</span>
                            </div>
                            <div className="text-xs text-gray-500">
                              {new Date(chat.createdAt!).toLocaleString()}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="settings">
                  <div className="space-y-6">
                    <h3 className="text-lg font-semibold text-space-cyan">Admin Settings</h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Button
                        variant="outline"
                        className="h-16 flex items-center justify-start space-x-3 border-purple-500/30 hover:bg-purple-500/20"
                        data-testid="button-manage-memories"
                      >
                        <Images className="text-purple-400" />
                        <span>Manage Event Memories</span>
                      </Button>
                      
                      <Button
                        variant="outline"
                        className="h-16 flex items-center justify-start space-x-3 border-indigo-500/30 hover:bg-indigo-500/20"
                        onClick={() => window.location.href = "/about"}
                        data-testid="button-edit-about"
                      >
                        <Edit className="text-indigo-400" />
                        <span>Edit About Page</span>
                      </Button>
                      
                      <Button
                        variant="outline"
                        className="h-16 flex items-center justify-start space-x-3 border-pink-500/30 hover:bg-pink-500/20"
                        data-testid="button-manage-admins"
                      >
                        <ShieldQuestion className="text-pink-400" />
                        <span>Manage Admin Accounts</span>
                      </Button>
                      
                      <Button
                        variant="outline"
                        className="h-16 flex items-center justify-start space-x-3 border-green-500/30 hover:bg-green-500/20"
                        data-testid="button-payment-history"
                      >
                        <DollarSign className="text-green-400" />
                        <span>Payment History</span>
                      </Button>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </div>
      </div>
    </VideoBackground>
  );
}
