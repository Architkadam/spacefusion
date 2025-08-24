import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface EventFiltersProps {
  locationFilter: string;
  typeFilter: string;
  onLocationChange: (value: string) => void;
  onTypeChange: (value: string) => void;
}

export default function EventFilters({
  locationFilter,
  typeFilter,
  onLocationChange,
  onTypeChange
}: EventFiltersProps) {
  return (
    <div className="flex flex-wrap gap-4 justify-center mb-8">
      <Select value={locationFilter} onValueChange={onLocationChange}>
        <SelectTrigger 
          className="bg-space-dark border border-space-purple/30 text-white focus:ring-space-purple w-[180px]"
          data-testid="select-location-filter"
        >
          <SelectValue placeholder="All Locations" />
        </SelectTrigger>
        <SelectContent className="bg-space-dark border-space-purple/30">
          <SelectItem value="all">All Locations</SelectItem>
          <SelectItem value="nearby">Nearby Events</SelectItem>
          <SelectItem value="mumbai">Mumbai</SelectItem>
          <SelectItem value="delhi">Delhi</SelectItem>
          <SelectItem value="bangalore">Bangalore</SelectItem>
          <SelectItem value="hyderabad">Hyderabad</SelectItem>
          <SelectItem value="pune">Pune</SelectItem>
        </SelectContent>
      </Select>
      
      <Select value={typeFilter} onValueChange={onTypeChange}>
        <SelectTrigger 
          className="bg-space-dark border border-space-purple/30 text-white focus:ring-space-purple w-[180px]"
          data-testid="select-type-filter"
        >
          <SelectValue placeholder="All Types" />
        </SelectTrigger>
        <SelectContent className="bg-space-dark border-space-purple/30">
          <SelectItem value="all">All Types</SelectItem>
          <SelectItem value="houseparties">House Parties</SelectItem>
          <SelectItem value="concerts">Concerts</SelectItem>
          <SelectItem value="shows">Shows</SelectItem>
          <SelectItem value="openmics">Open Mics</SelectItem>
          <SelectItem value="comedy">Comedy Shows</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
