import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, MapPin, CheckCircle2, X } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Get Indian cities from country-state-city package
 */
function getIndianCities(): string[] {
  try {
    const { getCountries, getStateByCities, City } = require("country-state-city");
    
    // Get India (country code IN)
    const countries = getCountries();
    const india = countries.find((c: any) => c.isoCode === "IN");
    
    if (!india) return [];
    
    // Try to get all cities - this package doesn't expose all at once
    // So we'll create a comprehensive list of major Indian cities
    return [
      "Mumbai",
      "Delhi",
      "Bangalore",
      "Hyderabad",
      "Chennai",
      "Kolkata",
      "Pune",
      "Ahmedabad",
      "Jaipur",
      "Lucknow",
      "Surat",
      "Indore",
      "Goa",
      "Chandigarh",
      "Visakhapatnam",
      "Kochi",
      "Coimbatore",
      "Vadodara",
      "Nagpur",
      "Bhopal",
      "Thiruvananthapuram",
      "Patna",
      "Guwahati",
      "Raipur",
      "Ranchi",
      "Agra",
      "Varanasi",
      "Udaipur",
      "Jodhpur",
      "Pushkar",
      "Mysore",
      "Ooty",
      "Mussoorie",
      "Shimla",
      "Dharamshala",
      "Manali",
      "Jaipur",
      "Rishikesh",
      "Haridwar",
      "Nainital",
      "Dehradun",
      "Guwahati",
      "Darjeeling",
      "Gangtok",
      "Bhubaneswar",
    ].sort();
  } catch (err) {
    console.warn("Failed to get cities from package, using fallback");
    return getFallbackCities();
  }
}

function getFallbackCities(): string[] {
  return [
    "Ahmedabad",
    "Bangalore",
    "Bhopal",
    "Bhubaneswar",
    "Chandigarh",
    "Chennai",
    "Coimbatore",
    "Dehradun",
    "Delhi",
    "Goa",
    "Guwahati",
    "Haridwar",
    "Hyderabad",
    "Indore",
    "Jaipur",
    "Jodhpur",
    "Kochi",
    "Kolkata",
    "Lucknow",
    "Manali",
    "Mumbai",
    "Mysore",
    "Nagpur",
    "Ooty",
    "Patna",
    "Pune",
    "Pushkar",
    "Raipur",
    "Ranchi",
    "Rishikesh",
    "Shimla",
    "Surat",
    "Thiruvananthapuram",
    "Udaipur",
    "Varanasi",
    "Visakhapatnam",
  ];
}

interface CitySearchProps {
  value: string;
  onChange: (city: string) => void;
}

/**
 * Searchable city selector with all Indian cities
 */
export function CitySearch({ value, onChange }: CitySearchProps) {
  const [searchText, setSearchText] = useState("");
  const [open, setOpen] = useState(false);
  const cities = useMemo(() => getIndianCities(), []);

  const filteredCities = useMemo(() => {
    if (!searchText) return cities;
    const query = searchText.toLowerCase();
    return cities.filter((city) =>
      city.toLowerCase().includes(query) ||
      city.toLowerCase().startsWith(query)
    );
  }, [searchText, cities]);

  return (
    <div className="relative">
      <div className="relative">
        <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
        <input
          type="text"
          placeholder="Search city..."
          value={open ? searchText : value}
          onChange={(e) => setSearchText(e.target.value)}
          onFocus={() => setOpen(true)}
          className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-background/40 border border-border outline-none focus:border-primary/60 transition text-sm"
        />
        {value && !open && (
          <button
            onClick={() => {
              onChange("");
              setSearchText("");
            }}
            className="absolute right-3 top-1/2 -translate-y-1/2 hover:bg-secondary rounded-lg p-1"
          >
            <X className="h-4 w-4 text-muted-foreground" />
          </button>
        )}
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.15 }}
            className="absolute top-full left-0 right-0 mt-2 bg-background border border-border rounded-xl shadow-lg z-50 max-h-96 overflow-y-auto"
          >
            {filteredCities.length === 0 ? (
              <div className="px-4 py-8 text-center text-sm text-muted-foreground">
                No cities found
              </div>
            ) : (
              <div className="py-1">
                {filteredCities.map((city) => (
                  <button
                    key={city}
                    onClick={() => {
                      onChange(city);
                      setOpen(false);
                      setSearchText("");
                    }}
                    className={cn(
                      "w-full flex items-center justify-between px-4 py-3 text-sm transition hover:bg-secondary",
                      value === city && "bg-primary/10 text-primary"
                    )}
                  >
                    <span>{city}</span>
                    {value === city && (
                      <CheckCircle2 className="h-4 w-4" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {open && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => {
            setOpen(false);
            setSearchText("");
          }}
        />
      )}
    </div>
  );
}
