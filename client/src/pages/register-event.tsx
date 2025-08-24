import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { insertEventSchema } from "@shared/schema";
import { z } from "zod";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Info, Upload } from "lucide-react";
import VideoBackground from "@/components/layout/video-background";
import Header from "@/components/layout/header";

const eventFormSchema = insertEventSchema.extend({
  banner: z.any().optional(),
  flyer: z.any().optional(),
});

type EventFormData = z.infer<typeof eventFormSchema>;

export default function RegisterEvent() {
  const { isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const [bannerPreview, setBannerPreview] = useState<string | null>(null);
  const [flyerPreview, setFlyerPreview] = useState<string | null>(null);

  const form = useForm<EventFormData>({
    resolver: zodResolver(eventFormSchema),
    defaultValues: {
      name: "",
      description: "",
      type: "",
      location: "",
      capacity: 0,
      price: 0,
      date: new Date(),
      time: "",
      ageLimit: "18+",
    },
  });

  const createEventMutation = useMutation({
    mutationFn: async (data: EventFormData) => {
      const formData = new FormData();
      
      // Append all form fields
      Object.entries(data).forEach(([key, value]) => {
        if (key === 'banner' || key === 'flyer') {
          if (value && value[0]) {
            formData.append(key, value[0]);
          }
        } else if (key === 'date') {
          formData.append(key, new Date(value).toISOString());
        } else {
          formData.append(key, value.toString());
        }
      });

      const response = await fetch("/api/events", {
        method: "POST",
        body: formData,
        credentials: "include",
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`${response.status}: ${errorText}`);
      }

      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Event submitted successfully! It will be reviewed by our admin team.",
      });
      form.reset();
      setBannerPreview(null);
      setFlyerPreview(null);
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
        description: "Failed to submit event. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Authentication Required",
        description: "Please log in to register an event.",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 1000);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  const handleFileChange = (field: 'banner' | 'flyer', files: FileList | null) => {
    if (files && files[0]) {
      const file = files[0];
      const reader = new FileReader();
      reader.onload = (e) => {
        if (field === 'banner') {
          setBannerPreview(e.target?.result as string);
        } else {
          setFlyerPreview(e.target?.result as string);
        }
      };
      reader.readAsDataURL(file);
      form.setValue(field, files);
    }
  };

  const onSubmit = (data: EventFormData) => {
    createEventMutation.mutate(data);
  };

  if (isLoading) {
    return (
      <VideoBackground>
        <Header />
        <div className="container mx-auto px-4 py-12">
          <div className="max-w-2xl mx-auto">
            <div className="bg-space-dark/80 rounded-xl p-6 animate-pulse" data-testid="loading-skeleton">
              <div className="h-8 bg-space-purple/20 rounded mb-6"></div>
              <div className="space-y-4">
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="h-12 bg-space-purple/20 rounded"></div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </VideoBackground>
    );
  }

  if (!isAuthenticated) return null;

  return (
    <VideoBackground>
      <Header />
      
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-2xl mx-auto">
          <div className="bg-gradient-to-br from-space-dark/90 to-space-darker/90 rounded-xl border border-space-purple/30 backdrop-blur-sm">
            <div className="p-6">
              <h1 className="text-2xl font-bold text-space-cyan mb-6" data-testid="text-register-title">
                Register Your Event
              </h1>

              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6" data-testid="form-register-event">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-white">Event Name</FormLabel>
                        <FormControl>
                          <Input 
                            {...field} 
                            className="bg-space-dark border-space-purple/30 text-white focus:ring-space-purple"
                            data-testid="input-event-name"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="type"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-white">Event Type</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger className="bg-space-dark border-space-purple/30 text-white focus:ring-space-purple"
                                           data-testid="select-event-type">
                                <SelectValue placeholder="Select Type" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent className="bg-space-dark border-space-purple/30">
                              <SelectItem value="houseparties">House Party</SelectItem>
                              <SelectItem value="concerts">Concert</SelectItem>
                              <SelectItem value="shows">Show</SelectItem>
                              <SelectItem value="openmics">Open Mic</SelectItem>
                              <SelectItem value="comedy">Comedy Show</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="capacity"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-white">Capacity</FormLabel>
                          <FormControl>
                            <Input 
                              {...field} 
                              type="number"
                              onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                              className="bg-space-dark border-space-purple/30 text-white focus:ring-space-purple"
                              data-testid="input-event-capacity"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="price"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-white">Price per Pass (₹)</FormLabel>
                          <FormControl>
                            <Input 
                              {...field} 
                              type="number"
                              step="0.01"
                              onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                              className="bg-space-dark border-space-purple/30 text-white focus:ring-space-purple"
                              data-testid="input-event-price"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="date"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-white">Date</FormLabel>
                          <FormControl>
                            <Input 
                              {...field} 
                              type="date"
                              value={field.value instanceof Date ? field.value.toISOString().split('T')[0] : field.value}
                              onChange={(e) => field.onChange(new Date(e.target.value))}
                              className="bg-space-dark border-space-purple/30 text-white focus:ring-space-purple"
                              data-testid="input-event-date"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="time"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-white">Time</FormLabel>
                        <FormControl>
                          <Input 
                            {...field} 
                            type="time"
                            className="bg-space-dark border-space-purple/30 text-white focus:ring-space-purple"
                            data-testid="input-event-time"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="location"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-white">Location</FormLabel>
                        <FormControl>
                          <Input 
                            {...field} 
                            className="bg-space-dark border-space-purple/30 text-white focus:ring-space-purple"
                            data-testid="input-event-location"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="banner"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-white">Event Banner</FormLabel>
                        <FormControl>
                          <div className="space-y-2">
                            <Input 
                              type="file"
                              accept="image/*"
                              onChange={(e) => handleFileChange('banner', e.target.files)}
                              className="bg-space-dark border-space-purple/30 text-white focus:ring-space-purple file:bg-space-purple file:text-white file:border-0"
                              data-testid="input-event-banner"
                            />
                            {bannerPreview && (
                              <img src={bannerPreview} alt="Banner preview" className="w-full h-32 object-cover rounded" />
                            )}
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="flyer"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-white">Event Flyer</FormLabel>
                        <FormControl>
                          <div className="space-y-2">
                            <Input 
                              type="file"
                              accept="image/*"
                              onChange={(e) => handleFileChange('flyer', e.target.files)}
                              className="bg-space-dark border-space-purple/30 text-white focus:ring-space-purple file:bg-space-purple file:text-white file:border-0"
                              data-testid="input-event-flyer"
                            />
                            {flyerPreview && (
                              <img src={flyerPreview} alt="Flyer preview" className="w-full h-32 object-cover rounded" />
                            )}
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-white">Description</FormLabel>
                        <FormControl>
                          <Textarea 
                            {...field} 
                            rows={4}
                            className="bg-space-dark border-space-purple/30 text-white focus:ring-space-purple"
                            data-testid="textarea-event-description"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="bg-space-orange/20 border border-space-orange/30 rounded-lg p-4">
                    <div className="flex items-center space-x-2">
                      <Info className="text-space-orange w-5 h-5" />
                      <p className="text-space-orange text-sm font-medium">Platform Fee Notice</p>
                    </div>
                    <p className="text-space-orange/80 text-sm mt-2">
                      A 10% platform fee will be charged from the event organizer for using SpaceFusion's services.
                    </p>
                  </div>

                  <Button 
                    type="submit" 
                    disabled={createEventMutation.isPending}
                    className="w-full gradient-space py-3 rounded-lg font-semibold text-white hover:shadow-lg hover:shadow-space-purple/50 transition-all duration-300"
                    data-testid="button-submit-event"
                  >
                    {createEventMutation.isPending ? "Submitting..." : "Register Event"}
                  </Button>
                </form>
              </Form>
            </div>
          </div>
        </div>
      </div>
    </VideoBackground>
  );
}
