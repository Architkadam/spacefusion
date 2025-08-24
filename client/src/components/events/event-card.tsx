import { Link } from "wouter";
import { MapPin } from "lucide-react";
import { Event } from "@shared/schema";

interface EventCardProps {
  event: Event;
}

export default function EventCard({ event }: EventCardProps) {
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

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <Link href={`/events/${event.id}`}>
      <a className="bg-space-dark/80 backdrop-blur-sm rounded-xl border border-space-purple/30 overflow-hidden hover:border-space-purple hover:shadow-xl hover:shadow-space-purple/20 transition-all duration-300 cursor-pointer block"
         data-testid={`card-event-${event.id}`}>
        <img 
          src={event.bannerUrl || "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=300"} 
          alt={event.name}
          className="w-full h-48 object-cover"
          data-testid={`img-event-banner-${event.id}`}
        />
        <div className="p-6">
          <h3 className="text-xl font-bold mb-2 text-space-cyan" data-testid={`text-event-name-${event.id}`}>
            {event.name}
          </h3>
          <p className="text-gray-300 mb-3 flex items-center" data-testid={`text-event-location-${event.id}`}>
            <MapPin className="text-space-orange mr-2 w-4 h-4" />
            {event.location}
          </p>
          <div className="flex justify-between items-center mb-3">
            <span className="text-space-emerald font-semibold" data-testid={`text-event-capacity-${event.id}`}>
              {event.capacity} passes available
            </span>
            <span className="text-space-purple font-bold" data-testid={`text-event-price-${event.id}`}>
              ₹{event.price}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <div className={`rounded-lg px-3 py-1 inline-block ${getTypeColor(event.type)}`}>
              <span className="text-sm font-medium capitalize" data-testid={`text-event-type-${event.id}`}>
                {event.type.replace(/([A-Z])/g, ' $1').trim()}
              </span>
            </div>
            <span className="text-gray-400 text-sm" data-testid={`text-event-date-${event.id}`}>
              {formatDate(event.date)}
            </span>
          </div>
        </div>
      </a>
    </Link>
  );
}
