"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Plane,
  MapPin,
  Users,
  Luggage,
  Star,
  Check,
  Building2,
  Phone,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { format } from "date-fns";
import { CalendarIcon, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useBooking } from "@/contexts/booking-context";
import { useLanguage } from "@/contexts/language-context";
import { useRouter } from "next/navigation";
import {
  GooglePlacesAutocomplete,
  PlaceSelection,
} from "@/components/google-places-autocomplete";

interface Route {
  id: string;
  name: string;
  price: number;
  duration: string;
  popular: boolean;
  active: boolean;
}

interface Vehicle {
  id: string;
  type: string;
  passengers: number;
  luggage: number;
  pricePerDay: number;
  active: boolean;
  cars: Car[];
}

interface Car {
  id: string;
  name: string;
  year: string;
  features: string[];
  image: string | null;
  rating: number;
  active: boolean;
}

const carModels = {
  Sedan: [
    {
      id: "toyota-camry",
      name: "Toyota Camry",
      year: "2022",
      features: ["เครื่องปรับอากาศ", "เบาะหนัง", "GPS", "WiFi"],
      image: "/camry2.png",
      rating: 4.8,
    },
    {
      id: "honda-accord",
      name: "Honda Accord",
      year: "2023",
      features: ["เครื่องปรับอากาศ", "เบาะผ้า", "GPS", "USB Charger"],
      image: "/accord.png",
      rating: 4.7,
    },
    {
      id: "nissan-altima",
      name: "Nissan Altima",
      year: "2022",
      features: ["เครื่องปรับอากาศ", "เบาะหนัง", "Bluetooth", "GPS"],
      image: "/nissanat.jpg",
      rating: 4.6,
    },
  ],
  SUV: [
    {
      id: "toyota-fortuner",
      name: "Toyota Fortuner",
      year: "2023",
      features: ["เครื่องปรับอากาศ", "เบาะหนัง", "GPS", "WiFi", "กระจกฟิล์ม"],
      image: "/Fortuner.jpg",
      rating: 4.9,
    },
    {
      id: "ford-everest",
      name: "Ford Everest",
      year: "2022",
      features: ["เครื่องปรับอากาศ", "เบาะหนัง", "GPS", "Android Auto"],
      image: "/ford.png",
      rating: 4.8,
    },
    {
      id: "isuzu-mu-x",
      name: "Isuzu MU-X",
      year: "2023",
      features: ["เครื่องปรับอากาศ", "เบาะผ้า", "GPS", "USB Charger"],
      image: "/mux.png",
      rating: 4.7,
    },
  ],
  Van: [
    {
      id: "toyota-hiace",
      name: "Toyota Hiace",
      year: "2022",
      features: [
        "เครื่องปรับอากาศ",
        "เบาะนั่งสบาย",
        "GPS",
        "WiFi",
        "ที่วางกระเป๋า",
      ],
      image: "/hiace.webp",
      rating: 4.8,
    },
    {
      id: "hyundai-h1",
      name: "Hyundai H1",
      year: "2023",
      features: [
        "เครื่องปรับอากาศ",
        "เบาะหนัง",
        "GPS",
        "Android Auto",
        "โต๊ะพับได้",
      ],
      image: "/Hyundai.jpg",
      rating: 4.9,
    },
    {
      id: "nissan-urvan",
      name: "Nissan Urvan",
      year: "2022",
      features: ["เครื่องปรับอากาศ", "เบาะผ้า", "GPS", "USB Charger"],
      image: "/NissanUrvan.png",
      rating: 4.6,
    },
  ],
};

// Helper functions to get display names (moved inside component to access t function)

export function RouteSelection() {
  const { bookingData, updateBookingData } = useBooking();
  const { t, language } = useLanguage();
  const router = useRouter();

  // Helper function to get localized name
  // Tries to get translation from language context first, then falls back to Thai name from database
  const getLocalizedName = (item: any) => {
    if (!item) return "";

    // If item has a value field, try to get translation using it as a key
    if (item.value) {
      const translationKey = `location.${item.value}`;
      const translated = t(translationKey);

      // If translation exists (not returning the key itself), use it
      if (translated !== translationKey) {
        return translated;
      }
    }

    // Fallback to Thai name from database
    return item.name || "";
  };
  const [routes, setRoutes] = React.useState<Route[]>([]);
  const [vehicles, setVehicles] = React.useState<Vehicle[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [vehiclesLoading, setVehiclesLoading] = React.useState(true);
  const [dynamicPrices, setDynamicPrices] = React.useState({
    sedan: 1000,
    innova: 1200,
    fortuner: 1400,
    van: 1900,
  });
  const [selectedRoute, setSelectedRoute] = React.useState("");
  const [selectedVehicle, setSelectedVehicle] = React.useState("");
  const [selectedCar, setSelectedCar] = React.useState("");
  const [selectedDate, setSelectedDate] = React.useState<Date>();
  const [selectedTime, setSelectedTime] = React.useState("");
  const [selectedOrigin, setSelectedOrigin] = React.useState("");
  const [selectedDestination, setSelectedDestination] = React.useState("");
  const [showPriceModal, setShowPriceModal] = React.useState(false);
  const [selectedCarType, setSelectedCarType] = React.useState("");
  const [originType, setOriginType] = React.useState("");
  const [destType, setDestType] = React.useState("");
  const [originPlace, setOriginPlace] = React.useState("");
  const [destinationPlace, setDestinationPlace] = React.useState("");
  const [originFlightNumber, setOriginFlightNumber] = React.useState("");
  const [destinationFlightNumber, setDestinationFlightNumber] =
    React.useState("");
  const [originRoomNumber, setOriginRoomNumber] = React.useState("");
  const [serviceType, setServiceType] = React.useState<"transfer" | "daily">(
    "transfer",
  );
  const [selectedProvince, setSelectedProvince] = React.useState("");

  // Distance-based pricing states
  const [originPlaceId, setOriginPlaceId] = React.useState("");
  const [destinationPlaceId, setDestinationPlaceId] = React.useState("");
  const [distanceInfo, setDistanceInfo] = React.useState<{
    distanceKm: number;
    distanceText: string;
    durationText: string;
  } | null>(null);
  const [calculatedPrice, setCalculatedPrice] = React.useState<number>(0);
  const [ratePerKm, setRatePerKm] = React.useState<number>(15);
  const [commission, setCommission] = React.useState<number>(0);
  const [vehiclePrices, setVehiclePrices] = React.useState<Record<string, number>>({});
  const [distanceLoading, setDistanceLoading] = React.useState(false);

  // API Data
  const [apiOrigins, setApiOrigins] = React.useState<any[]>([]);
  const [apiDestinations, setApiDestinations] = React.useState<any[]>([]);
  const [originsLoading, setOriginsLoading] = React.useState(true);

  // Provinces for daily rental
  const [provinces, setProvinces] = React.useState<any[]>([]);
  const [provincesLoading, setProvincesLoading] = React.useState(true);
  const [showProvinceModal, setShowProvinceModal] = React.useState(false);
  const [selectedProvinceData, setSelectedProvinceData] =
    React.useState<any>(null);
  const [showContactModal, setShowContactModal] = React.useState(false);

  // Fetch origins, destinations, and provinces from API
  React.useEffect(() => {
    const fetchData = async () => {
      try {
        const [originsRes, destinsRes, provincesRes] = await Promise.all([
          fetch("/api/origins"),
          fetch("/api/destinations"),
          fetch("/api/provinces"),
        ]);

        if (originsRes.ok) {
          const originsData = await originsRes.json();
          setApiOrigins(originsData);
        }

        if (destinsRes.ok) {
          const destinsData = await destinsRes.json();
          setApiDestinations(destinsData);
        }

        if (provincesRes.ok) {
          const provincesData = await provincesRes.json();
          setProvinces(provincesData);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setOriginsLoading(false);
        setProvincesLoading(false);
      }
    };

    fetchData();
  }, []);

  // Auto-fill airport names when selecting airport type (except for Bangkok which uses dropdown)
  React.useEffect(() => {
    if (
      originType === "airport" &&
      selectedOrigin &&
      selectedOrigin !== "bangkok"
    ) {
      switch (selectedOrigin) {
        case "suvarnabhumi":
          setOriginPlace("สนามบินสุวรรณภูมิ");
          break;
        case "donmueang":
          setOriginPlace("สนามบินดอนเมือง");
          break;
        case "suvarnabhumi-donmueang":
          setOriginPlace("สนามบินสุวรรณภูมิ / สนามบินดอนเมือง");
          break;
        default:
          break;
      }
    } else if (originType !== "airport") {
      // Clear when not airport type
      if (originPlace.includes("สนามบิน")) {
        setOriginPlace("");
      }
    } else if (
      originType === "airport" &&
      selectedOrigin === "bangkok" &&
      !originPlace
    ) {
      // Clear the field when switching to Bangkok airport mode to show dropdown
      setOriginPlace("");
    }
  }, [originType, selectedOrigin]);

  React.useEffect(() => {
    if (
      destType === "airport" &&
      selectedDestination &&
      selectedDestination !== "bangkok"
    ) {
      switch (selectedDestination) {
        case "suvarnabhumi":
          setDestinationPlace("สนามบินสุวรรณภูมิ");
          break;
        case "donmueang":
          setDestinationPlace("สนามบินดอนเมือง");
          break;
        case "suvarnabhumi-donmueang":
          setDestinationPlace("สนามบินสุวรรณภูมิ / สนามบินดอนเมือง");
          break;
        default:
          break;
      }
    } else if (destType !== "airport") {
      // Clear when not airport type
      if (destinationPlace.includes("สนามบิน")) {
        setDestinationPlace("");
      }
    } else if (
      destType === "airport" &&
      selectedDestination === "bangkok" &&
      !destinationPlace
    ) {
      // Clear the field when switching to Bangkok airport mode to show dropdown
      setDestinationPlace("");
    }
  }, [destType, selectedDestination]);

  // Helper functions to get display names with translation
  const getOriginDisplayName = (origin: string) => {
    switch (origin) {
      case "suvarnabhumi":
        return t("location.suvarnabhumi");
      case "donmueang":
        return t("location.donmueang");
      case "samutprakarn-thonglor-sukhumvit":
        return t("location.samutprakarn");
      case "donmueang-jaengwattana-bangkhen-charoennakorn":
        return t("location.donmueang-jaengwattana");
      case "suvarnabhumi-donmueang":
        return t("location.suvarnabhumi-donmueang");
      default:
        return t("routes.origin");
    }
  };

  const getDestinationDisplayName = (destination: string) => {
    switch (destination) {
      case "pattaya":
        return t("location.pattaya");
      case "banphe-huahin":
        return t("location.banphe-huahin");
      case "pattaya-jaengwattana-bangkhen-charoennakorn":
        return t("location.pattaya-jaengwattana");
      case "banphe-port":
        return t("location.banphe-port");
      case "in-city":
        return t("location.in-city");
      default:
        return t("routes.destination");
    }
  };
  const [customerInfo, setCustomerInfo] = React.useState({
    name: "",
    surname: "",
    tel: "",
    email: "",
  });

  React.useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch routes
        const routesResponse = await fetch("/api/routes");
        if (routesResponse.ok) {
          const routesData = await routesResponse.json();
          setRoutes(routesData);
        }

        // Fetch vehicles
        const vehiclesResponse = await fetch("/api/vehicles");
        if (vehiclesResponse.ok) {
          const vehiclesData = await vehiclesResponse.json();
          setVehicles(vehiclesData);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
        setVehiclesLoading(false);
      }
    };

    fetchData();
  }, []);

  // Fetch dynamic prices when route changes (fallback)
  React.useEffect(() => {
    if (selectedOrigin && selectedDestination) {
      fetchDynamicPrices();
    }
  }, [selectedOrigin, selectedDestination]);

  const fetchDynamicPrices = async () => {
    try {
      const response = await fetch(
        `/api/prices?origin=${selectedOrigin}&destination=${selectedDestination}`,
      );
      if (response.ok) {
        const data = await response.json();
        setDynamicPrices(data.prices);
      }
    } catch (error) {
      console.error("Error fetching dynamic prices:", error);
    }
  };

  // Helper: look up placeId for a place name
  const fetchPlaceId = React.useCallback(
    async (name: string): Promise<string> => {
      try {
        const res = await fetch(
          `/api/search-place?q=${encodeURIComponent(name)}`,
        );
        if (res.ok) {
          const data = await res.json();
          return data.placeId || "";
        }
      } catch (e) {
        console.error("fetchPlaceId error:", e);
      }
      return "";
    },
    [],
  );

  // Auto-set origin placeId when airport type is selected (non-Bangkok airports)
  React.useEffect(() => {
    if (
      originType === "airport" &&
      originPlace &&
      !originPlace.includes(" / ")
    ) {
      fetchPlaceId(originPlace).then((id) => {
        if (id) setOriginPlaceId(id);
      });
    }
  }, [originType, originPlace]);

  // Auto-set destination placeId when airport type is selected (non-Bangkok airports)
  React.useEffect(() => {
    if (
      destType === "airport" &&
      destinationPlace &&
      !destinationPlace.includes(" / ")
    ) {
      fetchPlaceId(destinationPlace).then((id) => {
        if (id) setDestinationPlaceId(id);
      });
    }
  }, [destType, destinationPlace]);

  // Calculate distance when both place IDs are set
  React.useEffect(() => {
    if (originPlaceId && destinationPlaceId) {
      fetchDistancePrice();
    } else {
      setDistanceInfo(null);
      setCalculatedPrice(0);
    }
  }, [originPlaceId, destinationPlaceId]);

  const fetchDistancePrice = async () => {
    if (!originPlaceId || !destinationPlaceId) return;

    setDistanceLoading(true);
    try {
      const response = await fetch(
        `/api/calculate-distance?originPlaceId=${originPlaceId}&destinationPlaceId=${destinationPlaceId}`,
      );
      if (response.ok) {
        const data = await response.json();
        setDistanceInfo(data.distance);
        setCalculatedPrice(data.calculatedPrice);
        setRatePerKm(data.ratePerKm);
        setCommission(data.commission ?? 0);
        setVehiclePrices(data.vehiclePrices ?? {});
      }
    } catch (error) {
      console.error("Error calculating distance:", error);
    } finally {
      setDistanceLoading(false);
    }
  };

  // Update context when selections change
  React.useEffect(() => {
    updateBookingData({
      selectedRoute,
      selectedVehicle,
      selectedCar,
      selectedDate,
      selectedTime,
    });
  }, [
    selectedRoute,
    selectedVehicle,
    selectedCar,
    selectedDate,
    selectedTime,
    updateBookingData,
  ]);

  return (
    <section className="-mt-16 pb-12 relative z-10">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          {/* Route Selection */}
          <Card className="mb-8 rounded-2xl shadow-lg border-0 bg-white/95 backdrop-blur-sm">
            <CardHeader className="pb-0">
              <CardTitle className="flex items-center gap-3 mb-4">
                <span className="h-8 w-8 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                  <MapPin className="h-4 w-4" />
                </span>
                {serviceType === "transfer"
                  ? t("routes.service.transfer")
                  : t("routes.service.daily")}
              </CardTitle>

              {/* Service Type Tabs */}
              <div className="flex gap-2 border-b">
                <button
                  type="button"
                  onClick={() => {
                    setServiceType("transfer");
                    setSelectedProvince("");
                  }}
                  className={cn(
                    "flex-1 px-4 py-3 text-sm font-medium transition-all relative",
                    serviceType === "transfer"
                      ? "text-blue-600"
                      : "text-gray-500 hover:text-gray-700",
                  )}
                >
                  {t("routes.service.transfer")}
                  {serviceType === "transfer" && (
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    console.log("Switching to daily mode");
                    setServiceType("daily");
                    setSelectedOrigin("");
                    setSelectedDestination("");
                    setSelectedTime("");
                  }}
                  className={cn(
                    "flex-1 px-4 py-3 text-sm font-medium transition-all relative",
                    serviceType === "daily"
                      ? "text-blue-600"
                      : "text-gray-500 hover:text-gray-700",
                  )}
                >
                  {t("routes.service.daily")}
                  {serviceType === "daily" && (
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />
                  )}
                </button>
              </div>
            </CardHeader>
            <CardContent className="space-y-6 pt-6">
              {serviceType === "transfer" ? (
                <>
                  {/* Transfer Mode: Origin & Destination */}
                  {/* Origin Selection */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm font-medium">
                      <div className="w-3 h-3 rounded-full bg-blue-500 flex items-center justify-center">
                        <div className="w-1.5 h-1.5 rounded-full bg-white"></div>
                      </div>
                      <span>{t("routes.origin")}</span>
                    </div>
                    <Select
                      value={selectedOrigin}
                      onValueChange={(value) => {
                        setSelectedOrigin(value);
                        setSelectedDestination(""); // Clear destination when origin changes
                        // Auto-check airport checkbox and fill place name if selected origin is an airport
                        const selectedOriginData = apiOrigins.find((o) => o.value === value);
                        if (selectedOriginData?.icon === "plane") {
                          setOriginType("airport");
                          setOriginPlace(getLocalizedName(selectedOriginData));
                        }
                      }}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder={t("routes.select.origin")} />
                      </SelectTrigger>
                      <SelectContent>
                        {originsLoading ? (
                          <div className="p-2 text-center text-sm text-gray-500">
                            {t("common.loading")}
                          </div>
                        ) : apiOrigins.length === 0 ? (
                          <div className="p-2 text-center text-sm text-gray-500">
                            {t("routes.select.origin")}
                          </div>
                        ) : (
                          apiOrigins.map((origin) => (
                            <SelectItem key={origin.id} value={origin.value}>
                              <div className="flex items-center gap-2">
                                {origin.icon === "plane" ? (
                                  <Plane className="h-4 w-4" />
                                ) : (
                                  <MapPin className="h-4 w-4" />
                                )}
                                <span>{getLocalizedName(origin)}</span>
                              </div>
                            </SelectItem>
                          ))
                        )}
                      </SelectContent>
                    </Select>
                    {/* Location Type Selection (checkbox style) */}
                    <div className="mt-3 flex items-center gap-4">
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="origin-airport"
                          checked={originType === "airport"}
                          onCheckedChange={(checked) =>
                            setOriginType(checked ? "airport" : "")
                          }
                        />
                        <label
                          htmlFor="origin-airport"
                          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 flex items-center gap-1.5 cursor-pointer"
                        >
                          <Plane className="h-4 w-4" />
                          {t("routes.location.airport")}
                        </label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="origin-hotel"
                          checked={originType === "hotel"}
                          onCheckedChange={(checked) =>
                            setOriginType(checked ? "hotel" : "")
                          }
                        />
                        <label
                          htmlFor="origin-hotel"
                          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 flex items-center gap-1.5 cursor-pointer"
                        >
                          <Building2 className="h-4 w-4" />
                          {t("routes.location.hotel")}
                        </label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="origin-other"
                          checked={originType === "other"}
                          onCheckedChange={(checked) =>
                            setOriginType(checked ? "other" : "")
                          }
                        />
                        <label
                          htmlFor="origin-other"
                          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                        >
                          {t("routes.location.other")}
                        </label>
                      </div>
                    </div>

                    {/* Place Input */}
                    <div className="mt-3 space-y-3">
                      {/* Show airport dropdown for Bangkok when airport is selected */}
                      {originType === "airport" &&
                      selectedOrigin === "bangkok" ? (
                        <Select
                          value={originPlace}
                          onValueChange={setOriginPlace}
                        >
                          <SelectTrigger className="w-full text-base h-10">
                            <SelectValue
                              placeholder={t("location.airport.select")}
                            />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value={t("location.airport.donmueang")}>
                              <div className="flex items-center gap-2">
                                <Plane className="h-4 w-4" />
                                <span>{t("location.airport.donmueang")}</span>
                              </div>
                            </SelectItem>
                            <SelectItem
                              value={t("location.airport.suvarnabhumi")}
                            >
                              <div className="flex items-center gap-2">
                                <Plane className="h-4 w-4" />
                                <span>
                                  {t("location.airport.suvarnabhumi")}
                                </span>
                              </div>
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      ) : (
                        <GooglePlacesAutocomplete
                          placeholder={t("location.search.placeholder")}
                          value={originPlace}
                          onChange={(val) => {
                            setOriginPlace(val);
                            // Clear placeId when user types manually
                            if (originPlaceId) setOriginPlaceId("");
                          }}
                          onPlaceSelect={(place) => {
                            setOriginPlace(place.address);
                            setOriginPlaceId(place.placeId);
                          }}
                          className="w-full text-base h-10"
                        />
                      )}
                      {originType === "airport" && (
                        <Input
                          placeholder={t("datetime.flight")}
                          value={originFlightNumber}
                          onChange={(e) =>
                            setOriginFlightNumber(e.target.value)
                          }
                          className="w-full text-base h-10"
                        />
                      )}
                      {originType === "hotel" && (
                        <Input
                          placeholder="เลขห้อง (ถ้ามี)"
                          value={originRoomNumber}
                          onChange={(e) => setOriginRoomNumber(e.target.value)}
                          className="w-full text-base h-10"
                        />
                      )}
                    </div>
                  </div>

                  {/* Destination Selection */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm font-medium">
                      <div className="w-3 h-3 rounded-full bg-red-500 flex items-center justify-center">
                        <MapPin className="w-2 h-2 text-white" />
                      </div>
                      <span>{t("routes.destination")}</span>
                    </div>
                    <Select
                      value={selectedDestination}
                      onValueChange={setSelectedDestination}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue
                          placeholder={t("routes.select.destination")}
                        />
                      </SelectTrigger>
                      <SelectContent>
                        {originsLoading ? (
                          <div className="p-2 text-center text-sm text-gray-500">
                            {t("common.loading")}
                          </div>
                        ) : !selectedOrigin ? (
                          <div className="p-2 text-center text-sm text-gray-500">
                            {t("routes.select.origin.first")}
                          </div>
                        ) : apiDestinations.filter(
                            (d) => d.originValue === selectedOrigin,
                          ).length === 0 ? (
                          <div className="p-2 text-center text-sm text-gray-500">
                            {t("routes.no.destinations")}
                          </div>
                        ) : (
                          apiDestinations
                            .filter(
                              (dest) => dest.originValue === selectedOrigin,
                            )
                            .map((dest) => (
                              <SelectItem key={dest.id} value={dest.value}>
                                <div className="flex items-center gap-2">
                                  {dest.icon === "plane" ? (
                                    <Plane className="h-4 w-4" />
                                  ) : (
                                    <MapPin className="h-4 w-4" />
                                  )}
                                  <span>{getLocalizedName(dest)}</span>
                                </div>
                              </SelectItem>
                            ))
                        )}
                      </SelectContent>
                    </Select>
                    {/* Location Type Selection (checkbox style) */}
                    <div className="mt-3 flex items-center gap-4">
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="dest-airport"
                          checked={destType === "airport"}
                          onCheckedChange={(checked) => {
                            setDestType(checked ? "airport" : "");
                            if (!checked) setDestinationFlightNumber("");
                          }}
                        />
                        <label
                          htmlFor="dest-airport"
                          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 flex items-center gap-1.5 cursor-pointer"
                        >
                          <Plane className="h-4 w-4" />
                          {t("routes.location.airport")}
                        </label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="dest-hotel"
                          checked={destType === "hotel"}
                          onCheckedChange={(checked) => {
                            setDestType(checked ? "hotel" : "");
                            setDestinationFlightNumber("");
                          }}
                        />
                        <label
                          htmlFor="dest-hotel"
                          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 flex items-center gap-1.5 cursor-pointer"
                        >
                          <Building2 className="h-4 w-4" />
                          {t("routes.location.hotel")}
                        </label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="dest-other"
                          checked={destType === "other"}
                          onCheckedChange={(checked) => {
                            setDestType(checked ? "other" : "");
                            setDestinationFlightNumber("");
                          }}
                        />
                        <label
                          htmlFor="dest-other"
                          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                        >
                          {t("routes.location.other")}
                        </label>
                      </div>
                    </div>

                    {/* Destination Place Input */}
                    <div className="mt-3 space-y-3">
                      {/* Show airport dropdown for Bangkok when airport is selected */}
                      {destType === "airport" &&
                      selectedDestination === "bangkok" ? (
                        <Select
                          value={destinationPlace}
                          onValueChange={setDestinationPlace}
                        >
                          <SelectTrigger className="w-full text-base h-10">
                            <SelectValue
                              placeholder={t("location.airport.select")}
                            />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value={t("location.airport.donmueang")}>
                              <div className="flex items-center gap-2">
                                <Plane className="h-4 w-4" />
                                <span>{t("location.airport.donmueang")}</span>
                              </div>
                            </SelectItem>
                            <SelectItem
                              value={t("location.airport.suvarnabhumi")}
                            >
                              <div className="flex items-center gap-2">
                                <Plane className="h-4 w-4" />
                                <span>
                                  {t("location.airport.suvarnabhumi")}
                                </span>
                              </div>
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      ) : (
                        <GooglePlacesAutocomplete
                          placeholder={t("location.search.placeholder")}
                          value={destinationPlace}
                          onChange={(val) => {
                            setDestinationPlace(val);
                            // Clear placeId when user types manually
                            if (destinationPlaceId) setDestinationPlaceId("");
                          }}
                          onPlaceSelect={(place) => {
                            setDestinationPlace(place.address);
                            setDestinationPlaceId(place.placeId);
                          }}
                          className="w-full text-base h-10"
                        />
                      )}
                    </div>

                    {/* Selected Route Preview */}
                    {selectedOrigin && selectedDestination && (
                      <div className="mt-4 rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 p-3 text-sm flex items-center justify-center gap-2">
                        <MapPin className="h-4 w-4 text-blue-600" />
                        <span className="font-semibold text-blue-900">
                          {getOriginDisplayName(selectedOrigin)} →{" "}
                          {getDestinationDisplayName(selectedDestination)}
                        </span>
                      </div>
                    )}

                    {/* Distance & Price Info */}
                    {distanceLoading && (
                      <div className="mt-3 flex items-center justify-center gap-2 text-sm text-gray-500">
                        <div className="animate-spin h-4 w-4 border-2 border-gray-300 border-t-blue-600 rounded-full"></div>
                        <span>กำลังคำนวณระยะทาง...</span>
                      </div>
                    )}
                    {distanceInfo && !distanceLoading && (
                      <div className="mt-3 rounded-xl bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                              <MapPin className="h-5 w-5 text-green-600" />
                            </div>
                            <div>
                              <div className="text-sm font-medium text-green-800">
                                ระยะทาง: {distanceInfo.distanceText}
                              </div>
                              <div className="text-xs text-green-600">
                                เวลาเดินทางโดยประมาณ:{" "}
                                {distanceInfo.durationText}
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-xl font-bold text-green-700">
                              {calculatedPrice.toLocaleString()} ฿
                            </div>
                            <div className="text-xs text-green-500">
                              {ratePerKm} ฿/กม.
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Date and Time Selection */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant={"outline"}
                            className={cn(
                              "w-full justify-start text-left font-normal",
                              !selectedDate && "text-muted-foreground",
                            )}
                          >
                            <CalendarIcon className="mr-2 h-4 w-4 flex-shrink-0" />
                            {selectedDate ? (
                              format(selectedDate, "dd/MM/yyyy")
                            ) : (
                              <span>{t("routes.select.date")}</span>
                            )}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent
                          className="w-auto p-0"
                          align="center"
                          side="bottom"
                          avoidCollisions={true}
                          collisionPadding={16}
                        >
                          <Calendar
                            mode="single"
                            selected={selectedDate}
                            onSelect={setSelectedDate}
                            initialFocus
                            disabled={(date) =>
                              date < new Date() || date < new Date("1900-01-01")
                            }
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                    <div className="space-y-2">
                      <Select
                        value={selectedTime}
                        onValueChange={setSelectedTime}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder={t("routes.select.time")} />
                        </SelectTrigger>
                        <SelectContent>
                          {Array.from({ length: 48 }, (_, i) => {
                            const hour = Math.floor(i / 2)
                              .toString()
                              .padStart(2, "0");
                            const minute = i % 2 === 0 ? "00" : "30";
                            const timeValue = `${hour}:${minute}`;
                            return (
                              <SelectItem key={timeValue} value={timeValue}>
                                <div className="flex items-center gap-2">
                                  <Clock className="h-4 w-4" />
                                  {timeValue}
                                </div>
                              </SelectItem>
                            );
                          })}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* Check Price Button */}
                  <div className="mt-6 text-center">
                    <Button
                      size="lg"
                      className="px-12 py-6 text-lg font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg hover:shadow-xl transition-all"
                      onClick={() => {
                        // Show price modal with car options
                        setShowPriceModal(true);
                      }}
                      disabled={
                        !selectedOrigin ||
                        !selectedDestination ||
                        !selectedDate ||
                        !selectedTime
                      }
                    >
                      {t("routes.check.price")}
                    </Button>
                  </div>

                  {/* Tour & Travel Contact Section */}
                  <div className="mt-8 flex items-center justify-center gap-4 p-4 bg-gray-50 rounded-xl">
                    <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <svg
                        className="w-8 h-8 text-blue-600"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"
                        />
                      </svg>
                    </div>
                    <div className="text-left">
                      <h3 className="font-semibold text-gray-900">
                        Tour & Travel in Thailand
                      </h3>
                      <a
                        href="tel:0982812537"
                        className="text-blue-600 hover:text-blue-700 font-medium"
                      >
                        098 2812537
                      </a>
                      <button
                        onClick={() => setShowContactModal(true)}
                        className="block text-blue-500 hover:text-blue-600 text-sm font-medium mt-1"
                      >
                        {t("routes.book.now")}
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  {/* Daily Mode: Province Selection */}
                  <div className="space-y-4">
                    <div className="text-center mb-4">
                      <h3 className="text-lg font-semibold text-gray-800">
                        {t("routes.province.select")}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {t("routes.daily.service")}
                      </p>
                    </div>

                    {/* Province Grid */}
                    {provincesLoading ? (
                      <div className="text-center py-8 text-gray-500">
                        {t("common.loading")}
                      </div>
                    ) : provinces.length === 0 ? (
                      <div className="text-center py-8 text-gray-500">
                        <p>{t("routes.no.provinces")}</p>
                        <p className="text-sm">{t("routes.add.provinces")}</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-3">
                        {provinces.map((province) => (
                          <button
                            key={province.id}
                            onClick={() => {
                              setSelectedProvinceData(province);
                              setShowProvinceModal(true);
                            }}
                            className={cn(
                              "relative rounded-xl overflow-hidden border-2 transition-all duration-200",
                              "hover:scale-105 hover:shadow-lg border-gray-300 hover:border-blue-400",
                            )}
                          >
                            {/* Province Card with Background Image */}
                            <div className="relative w-full h-32 bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
                              {province.imageUrl && (
                                <img
                                  src={province.imageUrl}
                                  alt={province.name}
                                  className="absolute inset-0 w-full h-full object-cover"
                                />
                              )}
                              {/* Dark overlay for text readability */}
                              <div className="absolute inset-0 bg-black/30" />
                              {/* Province Name */}
                              <span className="relative z-10 text-2xl font-bold text-white drop-shadow-lg">
                                {getLocalizedName(province)}
                              </span>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Contact Staff Button */}
                    <div className="mt-6 text-center">
                      <Button
                        size="lg"
                        className="px-12 py-6 text-lg font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg hover:shadow-xl transition-all"
                        onClick={() => setShowContactModal(true)}
                      >
                        {t("routes.contact.staff")}
                      </Button>
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Price Check Modal */}
      <Dialog open={showPriceModal} onOpenChange={setShowPriceModal}>
        <DialogContent className="max-w-2xl mx-auto max-h-[90vh] overflow-y-auto rounded-2xl border shadow-xl">
          <DialogHeader>
            <DialogTitle className="text-center text-blue-600 font-bold text-base sm:text-lg">
              {t("routes.select.vehicle.type")}:{" "}
              {getOriginDisplayName(selectedOrigin)} →{" "}
              {getDestinationDisplayName(selectedDestination)}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            {/* Distance-based price summary */}
            {distanceInfo && calculatedPrice > 0 ? (
              <div className="rounded-xl bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 p-4 mb-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium text-green-800">
                      ระยะทาง: {distanceInfo.distanceText}
                    </div>
                    <div className="text-xs text-green-600">
                      เวลาเดินทาง: {distanceInfo.durationText} | อัตรา:{" "}
                      {ratePerKm} ฿/กม.
                      {commission > 0 && ` | com: ${commission.toLocaleString()} ฿`}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-green-700">
                      {calculatedPrice.toLocaleString()} ฿
                    </div>
                    <div className="text-xs text-green-600">ราคาพื้นฐาน</div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-xl bg-yellow-50 border border-yellow-200 p-4 mb-4 text-center text-sm text-yellow-700">
                กรุณาเลือกสถานที่ต้นทางและปลายทางจาก Google Maps เพื่อคำนวณราคา
              </div>
            )}

            {/* Car type selection with per-vehicle pricing */}
            {selectedOrigin && selectedDestination ? (
              <>
                {[
                  {
                    id: "sedan",
                    name: "SEDAN",
                    image: "/camry2.png",
                    persons: 3,
                    bags: 2,
                  },
                  {
                    id: "innova",
                    name: "INNOVA",
                    image: "/innova.png",
                    persons: 7,
                    bags: 4,
                  },
                  {
                    id: "fortuner",
                    name: "FORTUNER",
                    image: "/fortune.png",
                    persons: 7,
                    bags: 5,
                  },
                  {
                    id: "van",
                    name: "VAN",
                    image: "/van.png",
                    persons: 9,
                    bags: 8,
                  },
                ].map((car) => (
                  <div
                    key={car.id}
                    className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                      selectedCarType === car.id
                        ? "border-blue-500 bg-blue-50"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                    onClick={() => setSelectedCarType(car.id)}
                  >
                    <div className="flex items-center gap-4">
                      <input
                        type="radio"
                        checked={selectedCarType === car.id}
                        onChange={() => setSelectedCarType(car.id)}
                        className="w-5 h-5"
                      />
                      <img
                        src={car.image}
                        alt={car.name}
                        className="w-24 h-20 object-contain"
                      />
                      <div className="flex-1">
                        <h3 className="font-bold text-lg">{car.name}</h3>
                        <div className="flex items-center gap-4 text-sm text-gray-600">
                          <span>
                            👤 {car.persons} {t("car.persons")}
                          </span>
                          <span>
                            🧳 {car.bags} {t("car.bags")}
                          </span>
                        </div>
                      </div>
                      {distanceInfo && calculatedPrice > 0 && (
                        <div className="text-right">
                          <div className="text-xl font-bold text-blue-600">
                            {(vehiclePrices[car.id] || calculatedPrice).toLocaleString()} ฿
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </>
            ) : (
              <div className="text-center text-gray-500 py-8">
                {t("routes.select.origin.destination")}
              </div>
            )}

            {/* Customer Contact Section */}
            <div className="border-t pt-4 sm:pt-6 mt-4 sm:mt-6">
              <h3 className="text-base sm:text-lg font-bold mb-3 sm:mb-4 text-center">
                {t("customer.contact").toUpperCase()}
              </h3>
              <div className="space-y-3 sm:space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <Label
                      htmlFor="customer-name"
                      className="text-xs sm:text-sm font-medium"
                    >
                      {t("customer.firstname")}
                    </Label>
                    <Input
                      id="customer-name"
                      placeholder={t("customer.name.placeholder")}
                      value={customerInfo.name}
                      onChange={(e) =>
                        setCustomerInfo({
                          ...customerInfo,
                          name: e.target.value,
                        })
                      }
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label
                      htmlFor="customer-surname"
                      className="text-xs sm:text-sm font-medium"
                    >
                      {t("customer.lastname")}
                    </Label>
                    <Input
                      id="customer-surname"
                      placeholder={t("customer.surname.placeholder")}
                      value={customerInfo.surname}
                      onChange={(e) =>
                        setCustomerInfo({
                          ...customerInfo,
                          surname: e.target.value,
                        })
                      }
                      className="mt-1"
                    />
                  </div>
                </div>

                <div>
                  <Label
                    htmlFor="customer-tel"
                    className="text-xs sm:text-sm font-medium"
                  >
                    {t("customer.phone")}
                  </Label>
                  <Input
                    id="customer-tel"
                    placeholder={t("customer.phone.placeholder")}
                    value={customerInfo.tel}
                    onChange={(e) =>
                      setCustomerInfo({ ...customerInfo, tel: e.target.value })
                    }
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label
                    htmlFor="customer-email"
                    className="text-xs sm:text-sm font-medium"
                  >
                    {t("customer.email")}
                  </Label>
                  <Input
                    id="customer-email"
                    type="email"
                    placeholder={t("customer.email.placeholder")}
                    value={customerInfo.email}
                    onChange={(e) =>
                      setCustomerInfo({
                        ...customerInfo,
                        email: e.target.value,
                      })
                    }
                    className="mt-1"
                  />
                </div>
              </div>
            </div>

            {/* Continue Button */}
            <div className="pt-4 sm:pt-6">
              <Button
                className="w-full py-2 sm:py-3 text-base sm:text-lg font-semibold"
                disabled={
                  !selectedCarType ||
                  !customerInfo.name ||
                  !customerInfo.surname ||
                  !customerInfo.tel ||
                  !customerInfo.email ||
                  calculatedPrice <= 0
                }
                onClick={() => {
                  setShowPriceModal(false);

                  // Use per-vehicle price (includes surcharge + commission) or fallback to base price
                  const selectedPrice =
                    vehiclePrices[selectedCarType] || calculatedPrice || 0;

                  // Navigate to payment page with booking data
                  const paymentParams = new URLSearchParams({
                    origin: selectedOrigin,
                    destination: selectedDestination,
                    originPlace: originPlace,
                    destinationPlace: destinationPlace,
                    originFlightNumber: originFlightNumber,
                    destinationFlightNumber: destinationFlightNumber,
                    originRoomNumber: originRoomNumber,
                    date: selectedDate
                      ? selectedDate.toLocaleDateString("th-TH")
                      : "",
                    time: selectedTime,
                    carType: selectedCarType,
                    price: selectedPrice.toString(),
                    distanceKm: distanceInfo?.distanceKm?.toString() || "",
                    distanceText: distanceInfo?.distanceText || "",
                    durationText: distanceInfo?.durationText || "",
                    customerName: customerInfo.name,
                    customerSurname: customerInfo.surname,
                    customerPhone: customerInfo.tel,
                    customerEmail: customerInfo.email,
                  });

                  router.push(`/payment?${paymentParams.toString()}`);
                }}
              >
                {t("routes.proceed")}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Province Detail Modal */}
      <Dialog open={showProvinceModal} onOpenChange={setShowProvinceModal}>
        <DialogContent className="max-w-md mx-auto max-h-[90vh] overflow-y-auto rounded-2xl border shadow-xl">
          <DialogHeader>
            <DialogTitle className="text-center text-blue-600 font-bold text-lg">
              {t("routes.province.ad")}
            </DialogTitle>
          </DialogHeader>

          {selectedProvinceData && (
            <div className="space-y-4">
              {/* Province Advertisement Image */}
              <div className="relative w-full h-64 rounded-lg overflow-hidden bg-gradient-to-br from-blue-500 to-indigo-600">
                {selectedProvinceData.imageUrl ? (
                  <img
                    src={selectedProvinceData.imageUrl}
                    alt={selectedProvinceData.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <MapPin className="h-20 w-20 text-white opacity-50" />
                  </div>
                )}
              </div>

              {/* Province Details */}
              <div className="bg-gray-100 rounded-lg p-4">
                <h3 className="font-semibold text-lg mb-2">
                  {t("routes.province.details")}
                </h3>
                <p className="text-sm text-gray-700 whitespace-pre-line">
                  {selectedProvinceData.description}
                </p>
              </div>

              {/* Contact Button */}
              <Button
                className="w-full py-6 text-lg font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                onClick={() => {
                  setShowProvinceModal(false);
                  setShowContactModal(true);
                }}
              >
                {t("routes.contact.staff")}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Contact Staff Modal */}
      <Dialog open={showContactModal} onOpenChange={setShowContactModal}>
        <DialogContent className="max-w-md mx-auto rounded-2xl border shadow-xl">
          <DialogHeader>
            <DialogTitle className="text-center text-blue-600 font-bold text-xl flex items-center justify-center gap-2">
              <Phone className="h-6 w-6" />
              {t("routes.contact.us")}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 p-4">
            {/* Contact Options Grid */}
            <div className="grid grid-cols-2 gap-3">
              {/* LINE */}
              <button
                onClick={() => window.open("https://lin.ee/F4f3Xss", "_blank")}
                className="flex flex-col items-center justify-center p-6 rounded-xl bg-green-500 hover:bg-green-600 transition-all shadow-md hover:shadow-lg"
              >
                <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mb-3">
                  <svg className="w-10 h-10" viewBox="0 0 24 24" fill="#00B900">
                    <path d="M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63h2.386c.346 0 .627.285.627.63 0 .349-.281.63-.63.63H17.61v1.125h1.755zm-3.855 3.016c0 .27-.174.51-.432.596-.064.021-.133.031-.199.031-.211 0-.391-.09-.51-.25l-2.443-3.317v2.94c0 .344-.279.629-.631.629-.346 0-.626-.285-.626-.629V8.108c0-.27.173-.51.43-.595.06-.023.136-.033.194-.033.195 0 .375.104.495.254l2.462 3.33V8.108c0-.345.282-.63.63-.63.345 0 .63.285.63.63v4.771zm-5.741 0c0 .344-.282.629-.631.629-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63.346 0 .628.285.628.63v4.771zm-2.466.629H4.917c-.345 0-.63-.285-.63-.629V8.108c0-.345.285-.63.63-.63.348 0 .63.285.63.63v4.141h1.756c.348 0 .629.283.629.63 0 .344-.282.629-.629.629M24 10.314C24 4.943 18.615.572 12 .572S0 4.943 0 10.314c0 4.811 4.27 8.842 10.035 9.608.391.082.923.258 1.058.59.12.301.079.766.038 1.08l-.164 1.02c-.045.301-.24 1.186 1.049.645 1.291-.539 6.916-4.078 9.436-6.975C23.176 14.393 24 12.458 24 10.314" />
                  </svg>
                </div>
                <span className="text-white font-semibold text-lg">LINE</span>
              </button>

              {/* WhatsApp */}
              <button
                onClick={() =>
                  window.open("https://wa.me/66988889999", "_blank")
                }
                className="flex flex-col items-center justify-center p-6 rounded-xl bg-green-500 hover:bg-green-600 transition-all shadow-md hover:shadow-lg"
              >
                <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mb-3">
                  <svg className="w-10 h-10" viewBox="0 0 24 24" fill="#25D366">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                  </svg>
                </div>
                <span className="text-white font-semibold text-lg">
                  WhatsApp
                </span>
              </button>

              {/* Gmail */}
              <button
                onClick={() =>
                  (window.location.href = "mailto:support@example.com")
                }
                className="flex flex-col items-center justify-center p-6 rounded-xl bg-red-500 hover:bg-red-600 transition-all shadow-md hover:shadow-lg"
              >
                <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mb-3">
                  <svg className="w-10 h-10" viewBox="0 0 24 24" fill="#EA4335">
                    <path d="M24 5.457v13.909c0 .904-.732 1.636-1.636 1.636h-3.819V11.73L12 16.64l-6.545-4.91v9.273H1.636A1.636 1.636 0 0 1 0 19.366V5.457c0-2.023 2.309-3.178 3.927-1.964L5.455 4.64 12 9.548l6.545-4.91 1.528-1.145C21.69 2.28 24 3.434 24 5.457z" />
                  </svg>
                </div>
                <span className="text-white font-semibold text-lg">Gmail</span>
              </button>

              {/* Telegram */}
              <button
                onClick={() =>
                  window.open("https://t.me/yourusername", "_blank")
                }
                className="flex flex-col items-center justify-center p-6 rounded-xl bg-blue-500 hover:bg-blue-600 transition-all shadow-md hover:shadow-lg"
              >
                <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mb-3">
                  <svg className="w-10 h-10" viewBox="0 0 24 24" fill="#0088cc">
                    <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
                  </svg>
                </div>
                <span className="text-white font-semibold text-lg">
                  Telegram
                </span>
              </button>
            </div>

            {/* Phone Number */}
            <div className="mt-6 p-4 bg-gray-100 rounded-xl">
              <p className="text-center text-sm text-gray-600 mb-2">
                {t("routes.call.us")}
              </p>
              <a
                href="tel:0988889999"
                className="flex items-center justify-center gap-2 text-2xl font-bold text-gray-900 hover:text-blue-600 transition-colors"
              >
                <Phone className="h-6 w-6" />
                098-281-25379
              </a>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}
