import { useRoute, useLocation } from "wouter";
import { Loader2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";

export default function ListingDetail() {
  const [match, params] = useRoute("/listing/:id");
  const [, setLocation] = useLocation();
  const id = params?.id ? parseInt(params.id) : null;

  const { data: listing, isLoading } = trpc.listings.get.useQuery(
    { id: id! },
    { enabled: !!id }
  );

  if (!match) return null;

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Loader2 className="animate-spin text-[#012d1d]" size={40} />
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <h1 className="text-2xl font-bold text-[#012d1d] mb-4">Listing not found</h1>
        <Button onClick={() => setLocation("/")} className="bg-[#012d1d]">
          Back to Home
        </Button>
      </div>
    );
  }

  const images = listing.images ? JSON.parse(listing.images) : [];

  const amenities = [
    { icon: "wifi", label: "High-speed internet" },
    { icon: "local_laundry_service", label: "In-unit laundry" },
    { icon: "pets", label: "Pet friendly" },
    { icon: "layers", label: "Hardwood floors" },
  ];

  return (
    <div className="min-h-screen bg-[#f8f9fa]">
      {/* Header */}
      <header className="bg-white dark:bg-slate-900 border-b border-gray-100 dark:border-slate-800 sticky top-0 z-50">
        <div className="flex justify-between items-center w-full px-4 h-16 max-w-7xl mx-auto">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setLocation("/")}
              className="p-2 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors rounded-full text-emerald-900 dark:text-emerald-50"
            >
              <span className="material-symbols-outlined">arrow_back</span>
            </button>
            <h1 className="text-xl font-bold text-emerald-900 dark:text-emerald-50 font-['Public_Sans']">
              Housing Portal
            </h1>
          </div>
          <div className="hidden md:flex items-center gap-8">
            <nav className="flex gap-6">
              <a
                className="text-slate-500 dark:text-slate-400 font-['Public_Sans'] text-base font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors px-3 py-1 rounded-lg"
                href="/"
              >
                Home
              </a>
              <a
                className="text-emerald-700 dark:text-emerald-400 font-bold font-['Public_Sans'] text-base px-3 py-1 rounded-lg"
                href="/#listings"
              >
                Search
              </a>
            </nav>
          </div>
          <div className="md:hidden">
            <div className="w-8 h-8 rounded-full bg-[#1b4332] overflow-hidden"></div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto md:py-6 lg:px-6">
        {/* Image Gallery - Bento Grid */}
        <section className="grid grid-cols-1 md:grid-cols-4 md:grid-rows-2 gap-2 h-[400px] md:h-[600px] overflow-hidden md:rounded-xl px-4 md:px-0">
          {/* Main Image */}
          <div className="md:col-span-2 md:row-span-2 relative">
            <img
              className="w-full h-full object-cover"
              src={images[0] || "https://via.placeholder.com/600x600"}
              alt={listing.address}
            />
            <div className="absolute top-4 left-4">
              <span className="bg-[#aeeecb] text-[#002114] text-sm font-['Public_Sans'] font-bold px-3 py-1.5 rounded-full shadow-sm">
                {listing.availability === "available" ? "Available Now" : "Taken"}
              </span>
            </div>
          </div>

          {/* Secondary Images */}
          {images[1] && (
            <div className="hidden md:block md:col-span-1 md:row-span-1">
              <img className="w-full h-full object-cover" src={images[1]} alt="Kitchen" />
            </div>
          )}
          {images[2] && (
            <div className="hidden md:block md:col-span-1 md:row-span-1">
              <img className="w-full h-full object-cover" src={images[2]} alt="Bedroom" />
            </div>
          )}
          {images[3] && (
            <div className="hidden md:block md:col-span-2 md:row-span-1">
              <img className="w-full h-full object-cover" src={images[3]} alt="Balcony" />
            </div>
          )}
        </section>

        <div className="px-4 md:px-0 mt-6 flex flex-col lg:flex-row gap-6">
          {/* Content Column */}
          <div className="flex-grow space-y-6">
            {/* Title and Price Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="material-symbols-outlined text-[#2c694e] text-[20px]">
                    location_on
                  </span>
                  <span className="text-[#414844] font-['Public_Sans'] font-bold text-sm">
                    {listing.city}, {listing.province}
                  </span>
                </div>
                <h2 className="font-['Public_Sans'] text-3xl md:text-4xl font-bold text-[#012d1d] leading-tight">
                  {listing.address}
                </h2>
              </div>
              <div className="bg-[#1b4332] text-white p-4 rounded-xl flex items-baseline gap-1 md:self-start">
                <span className="text-2xl font-['Public_Sans'] font-bold">${listing.price}</span>
                <span className="text-[#86af99] font-['Public_Sans'] font-bold text-sm">/mo</span>
              </div>
            </div>

            {/* Key Stats Chips */}
            <div className="flex flex-wrap gap-4 py-4 border-y border-gray-100">
              <div className="flex items-center gap-3 bg-white border border-[#c1c8c2] px-5 py-3 rounded-xl shadow-sm">
                <span className="material-symbols-outlined text-[#012d1d]">bed</span>
                <div className="flex flex-col">
                  <span className="font-['Public_Sans'] text-base font-bold text-[#012d1d]">
                    {listing.bedrooms} Bed
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-3 bg-white border border-[#c1c8c2] px-5 py-3 rounded-xl shadow-sm">
                <span className="material-symbols-outlined text-[#012d1d]">bathtub</span>
                <div className="flex flex-col">
                  <span className="font-['Public_Sans'] text-base font-bold text-[#012d1d]">
                    {listing.bathrooms} Bath
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-3 bg-white border border-[#c1c8c2] px-5 py-3 rounded-xl shadow-sm">
                <span className="material-symbols-outlined text-[#012d1d]">square_foot</span>
                <div className="flex flex-col">
                  <span className="font-['Public_Sans'] text-base font-bold text-[#012d1d]">
                    {listing.squareFeet} sqft
                  </span>
                </div>
              </div>
            </div>

            {/* Description */}
            <section className="space-y-4">
              <h3 className="font-['Public_Sans'] text-2xl font-bold text-[#012d1d]">About this Home</h3>
              <p className="font-['Public_Sans'] text-base text-[#414844] leading-relaxed">
                {listing.description}
              </p>
              <p className="font-['Public_Sans'] text-base text-[#414844] leading-relaxed">
                This property is part of our commitment to providing dignified, affordable housing for families and individuals in the community. Located in a vibrant neighborhood with easy access to schools, shopping, and public transportation.
              </p>
            </section>

            {/* Amenities */}
            <section className="space-y-4">
              <h3 className="font-['Public_Sans'] text-2xl font-bold text-[#012d1d]">Amenities</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {amenities.map((amenity, idx) => (
                  <div key={idx} className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#aeeecb]/30 flex items-center justify-center text-[#2c694e]">
                      <span className="material-symbols-outlined text-sm">{amenity.icon}</span>
                    </div>
                    <span className="font-['Public_Sans'] text-base text-[#191c1d]">{amenity.label}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* Location Map */}
            <section className="space-y-4">
              <h3 className="font-['Public_Sans'] text-2xl font-bold text-[#012d1d]">Location</h3>
              <div className="w-full h-64 rounded-xl overflow-hidden border border-[#c1c8c2] bg-[#edeeef] relative">
                <img
                  className="w-full h-full object-cover opacity-60 grayscale"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuBvgvb_epkyWiY2H2s8ap3xb4pp1vMGtI1d_2syHyKUmVdLg0-TVg6nnCj6V_vOoJU5MXYVXWis2C_2gd33PP71KcIAY5Acfdr1LvEs6PIkhsIHGEgPA8IMFbyWRpAHU73fWW40m1f_LK-pYBx5_9eifqe9T1hPXAk3h9oHN0V0Sr5zEWNH1KatZSFal4KT5-zaNASCIWwqJW7w5QwLkp2kDCjHp3aP4pDkEcbmzOA5qrt299vqC7ijf0RNbnxmM-CaR0B4fYVxorU"
                  alt="Map"
                />
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="bg-[#012d1d] text-white p-3 rounded-full shadow-lg ring-4 ring-white">
                    <span className="material-symbols-outlined">home</span>
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* Sticky Sidebar */}
          <aside className="lg:w-[380px] lg:shrink-0 pb-24 md:pb-0">
            <div className="bg-white border border-[#c1c8c2] rounded-xl p-6 shadow-sm lg:sticky lg:top-24 space-y-6">
              <div className="space-y-4">
                <button className="w-full bg-[#2c694e] text-white font-['Public_Sans'] font-bold text-sm py-4 rounded-lg hover:opacity-90 transition-all flex items-center justify-center gap-2">
                  Apply Now
                </button>
                <button className="w-full border-2 border-[#717973] text-[#717973] font-['Public_Sans'] font-bold text-sm py-4 rounded-lg hover:bg-slate-50 transition-all flex items-center justify-center gap-2">
                  <span className="material-symbols-outlined text-[20px]">bookmark</span>
                  Save for Later
                </button>
              </div>

              {/* Contact Section */}
              <div className="border-t border-gray-100 pt-6">
                <h4 className="font-['Public_Sans'] text-base font-bold text-[#012d1d] mb-4">
                  Contact Agent
                </h4>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full overflow-hidden bg-[#e7e8e9]">
                    <img
                      alt="Agent profile"
                      className="w-full h-full object-cover"
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuAhPk5aFso85AA_8g1vdrgkwEFgJjMoaHgIEI0LGKkSzROJdDWqgdKLjPMW4maJbl32CGmYf3yKxtFKzO1CmKdnGVGchy9tV_aoi4y33XGODAC2GdRhYR2LURhmjwMjVx0tI0WmhsZIAUt34rqy-jXc9iaJZar85-oempRu5TPx4eCWrr-tTn6xMNqUDbB7gwtOrPREYr2MrFAcupb-iHzPTSDhlIjIl7jUZuX6UpplNuuEAaoUwCsxXuZQPjoKupj981SBlnX6DNg"
                    />
                  </div>
                  <div>
                    <p className="font-['Public_Sans'] text-base font-bold text-[#191c1d]">
                      Sarah Mitchell
                    </p>
                    <p className="text-[#414844] text-sm font-['Public_Sans'] font-bold">
                      Housing Specialist
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex items-center gap-3 text-[#2c694e]">
                  <span className="material-symbols-outlined">call</span>
                  <span className="font-['Public_Sans'] text-base font-bold">(503) 555-0128</span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-4 py-3 bg-white dark:bg-slate-900 border-t border-gray-100 dark:border-slate-800 shadow-[0_-1px_3px_0_rgba(0,0,0,0.05)]">
        <a
          className="flex flex-col items-center justify-center text-slate-500 dark:text-slate-400 px-3 py-1 font-['Public_Sans'] text-[11px] font-medium hover:text-emerald-700 dark:hover:text-emerald-300"
          href="/"
        >
          <span className="material-symbols-outlined">home</span>
          <span>Home</span>
        </a>
        <a
          className="flex flex-col items-center justify-center bg-emerald-50 dark:bg-emerald-900/30 text-emerald-900 dark:text-emerald-100 rounded-xl px-3 py-1 font-['Public_Sans'] text-[11px] font-medium transition-transform active:scale-90"
          href="/#listings"
        >
          <span className="material-symbols-outlined">search</span>
          <span>Search</span>
        </a>
        <a
          className="flex flex-col items-center justify-center text-slate-500 dark:text-slate-400 px-3 py-1 font-['Public_Sans'] text-[11px] font-medium hover:text-emerald-700 dark:hover:text-emerald-300"
          href="#"
        >
          <span className="material-symbols-outlined">bookmark</span>
          <span>Saved</span>
        </a>
        <a
          className="flex flex-col items-center justify-center text-slate-500 dark:text-slate-400 px-3 py-1 font-['Public_Sans'] text-[11px] font-medium hover:text-emerald-700 dark:hover:text-emerald-300"
          href="#"
        >
          <span className="material-symbols-outlined">assignment_turned_in</span>
          <span>Status</span>
        </a>
      </nav>
    </div>
  );
}
