import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import { Edit3, Save, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import VideoBackground from "@/components/layout/video-background";
import Header from "@/components/layout/header";
import { AboutContent } from "@shared/schema";

export default function About() {
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState("");

  const { data: aboutContent, isLoading } = useQuery<AboutContent>({
    queryKey: ["/api/about"],
    retry: false,
  });

  const updateAboutMutation = useMutation({
    mutationFn: async (content: string) => {
      return apiRequest("PUT", "/api/about", { content });
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "About content updated successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/about"] });
      setIsEditing(false);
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
        description: "Failed to update about content",
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    if (aboutContent) {
      setEditContent(aboutContent.content || "");
    }
  }, [aboutContent]);

  const handleEdit = () => {
    setIsEditing(true);
    setEditContent(aboutContent?.content || "");
  };

  const handleSave = () => {
    updateAboutMutation.mutate(editContent);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditContent(aboutContent?.content || "");
  };

  const defaultContent = `# About SpaceFusion

Welcome to SpaceFusion - your premier destination for discovering and experiencing the most exciting events in your area.

## Our Mission

At SpaceFusion, we believe that great events bring people together and create lasting memories. Our platform connects event organizers with enthusiastic attendees, making it easier than ever to discover, book, and enjoy amazing experiences.

## What We Offer

### For Event Attendees
- **Discover Events**: Browse a curated selection of concerts, comedy shows, house parties, open mics, and cultural events
- **Easy Booking**: Secure your spot with our simple booking system
- **Location-Based Search**: Find events near you with our smart location features
- **AI Assistant**: Get personalized recommendations from our SpaceFusion AI chatbot

### For Event Organizers
- **Event Registration**: Submit your events for review and approval
- **Professional Platform**: Leverage our professional event management tools
- **Community Reach**: Connect with a vibrant community of event enthusiasts
- **Secure Payments**: Handle transactions safely through our integrated payment system

## Our Community

SpaceFusion is more than just an event platform - we're a community of music lovers, comedy enthusiasts, culture seekers, and party-goers who share a passion for great experiences.

## Partnership Opportunities

Interested in becoming a SpaceFusion partner? We're always looking for talented event organizers, venues, and entertainment professionals to join our growing network.

## Contact Us

Have questions or feedback? Our team is here to help make your SpaceFusion experience amazing.

---

*SpaceFusion - Where Amazing Events Come to Life*`;

  const displayContent = aboutContent?.content || defaultContent;

  return (
    <VideoBackground>
      <Header />
      
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <div className="bg-gradient-to-br from-space-dark/90 to-space-darker/90 rounded-xl border border-space-purple/30 backdrop-blur-sm">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gradient-space" data-testid="text-about-title">
                  About SpaceFusion
                </h1>
                
                {isAuthenticated && user?.isAdmin && (
                  <div className="flex space-x-2">
                    {isEditing ? (
                      <>
                        <Button
                          onClick={handleSave}
                          disabled={updateAboutMutation.isPending}
                          className="bg-green-500 hover:bg-green-600"
                          data-testid="button-save-about"
                        >
                          <Save className="w-4 h-4 mr-2" />
                          {updateAboutMutation.isPending ? "Saving..." : "Save"}
                        </Button>
                        <Button
                          onClick={handleCancel}
                          variant="outline"
                          className="border-gray-500 text-gray-300 hover:bg-gray-500/20"
                          data-testid="button-cancel-edit"
                        >
                          <X className="w-4 h-4 mr-2" />
                          Cancel
                        </Button>
                      </>
                    ) : (
                      <Button
                        onClick={handleEdit}
                        variant="outline"
                        className="border-space-purple text-space-purple hover:bg-space-purple/20"
                        data-testid="button-edit-about"
                      >
                        <Edit3 className="w-4 h-4 mr-2" />
                        Edit Content
                      </Button>
                    )}
                  </div>
                )}
              </div>

              <div className="prose prose-invert prose-purple max-w-none" data-testid="about-content">
                {isLoading ? (
                  <div className="space-y-4">
                    {[...Array(6)].map((_, i) => (
                      <div key={i} className="h-4 bg-space-purple/20 rounded animate-pulse" data-testid={`skeleton-${i}`}></div>
                    ))}
                  </div>
                ) : isEditing ? (
                  <Textarea
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    rows={20}
                    className="w-full bg-space-dark/50 border-space-purple/30 text-white focus:ring-space-purple font-mono"
                    placeholder="Enter about content in Markdown format..."
                    data-testid="textarea-edit-about"
                  />
                ) : (
                  <div className="text-gray-300 space-y-6">
                    {displayContent.split('\n\n').map((paragraph, index) => {
                      if (paragraph.startsWith('# ')) {
                        return (
                          <h1 key={index} className="text-2xl font-bold text-space-cyan mb-4">
                            {paragraph.replace('# ', '')}
                          </h1>
                        );
                      } else if (paragraph.startsWith('## ')) {
                        return (
                          <h2 key={index} className="text-xl font-semibold text-space-purple mb-3">
                            {paragraph.replace('## ', '')}
                          </h2>
                        );
                      } else if (paragraph.startsWith('### ')) {
                        return (
                          <h3 key={index} className="text-lg font-medium text-space-orange mb-2">
                            {paragraph.replace('### ', '')}
                          </h3>
                        );
                      } else if (paragraph.startsWith('- ')) {
                        const listItems = paragraph.split('\n').filter(line => line.startsWith('- '));
                        return (
                          <ul key={index} className="list-disc list-inside space-y-1 text-gray-300">
                            {listItems.map((item, i) => (
                              <li key={i}>{item.replace('- ', '')}</li>
                            ))}
                          </ul>
                        );
                      } else if (paragraph.startsWith('---')) {
                        return <hr key={index} className="border-space-purple/30 my-6" />;
                      } else if (paragraph.startsWith('*') && paragraph.endsWith('*')) {
                        return (
                          <p key={index} className="text-center text-space-cyan italic">
                            {paragraph.replace(/^\*|\*$/g, '')}
                          </p>
                        );
                      } else {
                        return (
                          <p key={index} className="text-gray-300 leading-relaxed">
                            {paragraph}
                          </p>
                        );
                      }
                    })}
                  </div>
                )}
              </div>

              {/* Contact Section */}
              {!isEditing && (
                <div className="mt-8 pt-6 border-t border-space-purple/30">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="text-center p-4 bg-space-dark/30 rounded-lg">
                      <h4 className="font-semibold text-space-cyan mb-2">Events</h4>
                      <p className="text-gray-400 text-sm">Discover amazing events</p>
                    </div>
                    <div className="text-center p-4 bg-space-dark/30 rounded-lg">
                      <h4 className="font-semibold text-space-emerald mb-2">Community</h4>
                      <p className="text-gray-400 text-sm">Connect with event lovers</p>
                    </div>
                    <div className="text-center p-4 bg-space-dark/30 rounded-lg">
                      <h4 className="font-semibold text-space-orange mb-2">Partnership</h4>
                      <p className="text-gray-400 text-sm">Grow your event business</p>
                    </div>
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
