import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Loader2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { toast } from "sonner";

export default function Home() {
  const [, setLocation] = useLocation();
  const [adminClicks, setAdminClicks] = useState(0);
  const [contactForm, setContactForm] = useState({ name: "", email: "", message: "" });
  const adminClickTimeoutRef = useRef<NodeJS.Timeout | undefined>(undefined);
  const [submittingContact, setSubmittingContact] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Fetch listings
  const { data: listings, isLoading: listingsLoading } = trpc.listings.list.useQuery();
  const contactMutation = trpc.contact.submit.useMutation();

  // Handle 3-click logo unlock for admin
  const handleLogoClick = () => {
    setAdminClicks((prev) => prev + 1);

    if (adminClickTimeoutRef.current) {
      clearTimeout(adminClickTimeoutRef.current);
    }

    adminClickTimeoutRef.current = setTimeout(() => {
      setAdminClicks(0);
    }, 1000);

    if (adminClicks + 1 === 3) {
      setAdminClicks(0);
      setLocation("/admin");
      toast.success("Admin panel unlocked!");
    }
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!contactForm.name || !contactForm.email || !contactForm.message) {
      toast.error("Please fill in all fields");
      return;
    }

    setSubmittingContact(true);
    try {
      await contactMutation.mutateAsync(contactForm);
      toast.success("Thank you! We'll get back to you soon.");
      setContactForm({ name: "", email: "", message: "" });
    } catch (error) {
      toast.error("Failed to submit contact form");
    } finally {
      setSubmittingContact(false);
    }
  };

  const filteredListings = listings?.filter(
    (listing) =>
      listing.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
      listing.province.toLowerCase().includes(searchQuery.toLowerCase()) ||
      listing.postalCode.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  const availableListings = filteredListings.filter((l) => l.availability === "available");

  return (
    <div className="min-h-screen bg-[#f8f9fa] text-[#191c1d] overflow-x-hidden">
      {/* Header */}
      <header className="bg-white dark:bg-zinc-950 shadow-sm dark:shadow-none border-b border-zinc-100 dark:border-zinc-800 fixed top-0 w-full z-50 flex justify-between items-center px-6 md:px-12 h-16 max-w-7xl mx-auto left-1/2 -translate-x-1/2">
        <div
          onClick={handleLogoClick}
          className="flex items-center gap-2 cursor-pointer active:opacity-80 transition-all"
        >
          <span className="material-symbols-outlined text-[#1B4332] dark:text-emerald-500 text-2xl">
            home_work
          </span>
          <span className="font-['Public_Sans'] font-bold text-xl text-[#1B4332] dark:text-emerald-500 tracking-tight">
            LOW INCOME ORGANIZATION
          </span>
        </div>
        <nav className="hidden md:flex gap-8 items-center h-full">
          <a
            className="text-[#1B4332] dark:text-emerald-400 font-bold border-b-2 border-[#1B4332] pb-1 h-full flex items-center"
            href="#"
          >
            Home
          </a>
          <a
            className="text-zinc-600 dark:text-zinc-400 font-medium hover:text-[#1B4332] hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors px-2 py-1 rounded"
            href="#listings"
          >
            Find Housing
          </a>
          <a
            className="text-zinc-600 dark:text-zinc-400 font-medium hover:text-[#1B4332] hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors px-2 py-1 rounded"
            href="#contact"
          >
            Contact
          </a>
        </nav>
        <button className="md:hidden text-zinc-600">
          <span className="material-symbols-outlined">menu</span>
        </button>
      </header>

      <main className="pt-16">
        {/* Hero Section */}
        <section className="relative h-[600px] flex items-center overflow-hidden">
          <div className="absolute inset-0 z-0">
            <img
              className="w-full h-full object-cover brightness-[0.7]"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuCFYQQWfN4-6yyBA55pPiaE3EwOGQr44cfu9hXSgO7EqUy4rlSsvLRj9nOsLmbChZTwIF8ChpBC7Ine1MO1uf22dPfcGSjrtDGZ7qiX-_WTb36g3pbDgVizK1enPhwHn8h8VIzLiPJnz54Y0OCSMhtIP401FT4HjeNTJQcxXrQ5_WMpNz_GFCwPgaBw-mwge5fkuVazZr__FqufwYbfvQEjifO6sTUvxZ_YcU3Yno7Ef9YVRwQ0pKMCgoakZ47NqVOGDglqcA47fbM"
              alt="Modern apartment building"
            />
          </div>
          <div className="relative z-10 w-full max-w-7xl mx-auto px-6 md:px-12">
            <div className="max-w-2xl bg-white/95 backdrop-blur-sm p-8 md:p-12 rounded-xl shadow-xl">
              <h1 className="font-['Public_Sans'] text-4xl md:text-5xl font-bold text-[#012d1d] mb-4">
                Find Your Next Home
              </h1>
              <p className="font-['Public_Sans'] text-lg text-[#414844] mb-6">
                Connecting low-income families and individuals with modern, high-quality, and dignified housing solutions.
              </p>
              <div className="flex flex-col md:flex-row gap-2 md:gap-3">
                <div className="relative flex-grow">
                  <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-[#717973]">
                    location_on
                  </span>
                  <input
                    className="w-full pl-12 pr-4 h-12 bg-white border border-[#c1c8c2] rounded-lg focus:ring-2 focus:ring-[#012d1d] focus:border-[#012d1d] outline-none transition-all"
                    placeholder="Enter city or zip code"
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <button className="bg-[#012d1d] text-white px-8 h-12 rounded-lg font-['Public_Sans'] font-bold hover:opacity-90 transition-all flex items-center justify-center gap-2">
                  <span className="material-symbols-outlined">search</span>
                  Search Apartments
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Featured Listings */}
        <section id="listings" className="max-w-7xl mx-auto px-6 md:px-12 py-12">
          <div className="flex justify-between items-end mb-8">
            <div>
              <h2 className="font-['Public_Sans'] text-3xl md:text-4xl font-bold text-[#012d1d]">
                Featured Apartments
              </h2>
              <p className="font-['Public_Sans'] text-[#414844]">
                Handpicked safe and affordable communities.
              </p>
            </div>
          </div>

          {listingsLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="animate-spin text-[#012d1d]" size={32} />
            </div>
          ) : availableListings.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {availableListings.slice(0, 6).map((listing) => {
                const images = listing.images ? JSON.parse(listing.images) : [];
                return (
                  <div
                    key={listing.id}
                    className="bg-white border border-[#c1c8c2] rounded-xl overflow-hidden group hover:shadow-lg transition-all cursor-pointer"
                    onClick={() => setLocation(`/listing/${listing.id}`)}
                  >
                    <div className="h-64 overflow-hidden relative">
                      <img
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        src={images[0] || "https://via.placeholder.com/400x300"}
                        alt={listing.address}
                      />
                      <div className="absolute top-4 right-4 bg-[#aeeecb] text-[#002114] px-3 py-1 rounded-full font-['Public_Sans'] font-bold text-sm shadow-sm">
                        Available Now
                      </div>
                    </div>
                    <div className="p-6">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-['Public_Sans'] text-2xl font-bold text-[#012d1d]">
                          {listing.address.split(" ").slice(0, 2).join(" ")}
                        </h3>
                        <span className="text-[#2c694e] font-bold text-lg">${listing.price}/mo</span>
                      </div>
                      <div className="flex items-center gap-1 text-[#414844] mb-4">
                        <span className="material-symbols-outlined text-sm">location_on</span>
                        <span className="font-['Public_Sans'] text-sm">
                          {listing.city}, {listing.province}
                        </span>
                      </div>
                      <div className="flex gap-4 mb-4 py-2 border-y border-[#c1c8c2]/30">
                        <div className="flex items-center gap-1 text-[#414844]">
                          <span className="material-symbols-outlined text-sm">bed</span>
                          <span className="text-sm font-['Public_Sans']">{listing.bedrooms} Bed</span>
                        </div>
                        <div className="flex items-center gap-1 text-[#414844]">
                          <span className="material-symbols-outlined text-sm">bathtub</span>
                          <span className="text-sm font-['Public_Sans']">{listing.bathrooms} Bath</span>
                        </div>
                      </div>
                      <button className="w-full border-2 border-[#2c694e] text-[#2c694e] py-3 rounded-lg font-['Public_Sans'] font-bold hover:bg-[#2c694e] hover:text-white transition-colors">
                        View Details
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-[#414844] font-['Public_Sans']">No listings found matching your search.</p>
            </div>
          )}
        </section>

        {/* How It Works */}
        <section className="bg-[#edeeef] py-12">
          <div className="max-w-7xl mx-auto px-6 md:px-12 text-center">
            <h2 className="font-['Public_Sans'] text-3xl md:text-4xl font-bold text-[#012d1d] mb-12">
              How It Works
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
              <div className="flex flex-col items-center">
                <div className="w-20 h-20 bg-[#1b4332] text-[#c1ecd4] rounded-full flex items-center justify-center mb-4 shadow-md">
                  <span className="material-symbols-outlined text-4xl">search</span>
                </div>
                <h3 className="font-['Public_Sans'] text-2xl font-bold text-[#012d1d] mb-2">1. Search</h3>
                <p className="font-['Public_Sans'] text-[#414844] max-w-xs">
                  Browse verified listings that meet strict quality and affordability standards in your preferred area.
                </p>
              </div>
              <div className="flex flex-col items-center">
                <div className="w-20 h-20 bg-[#1b4332] text-[#c1ecd4] rounded-full flex items-center justify-center mb-4 shadow-md">
                  <span className="material-symbols-outlined text-4xl">assignment</span>
                </div>
                <h3 className="font-['Public_Sans'] text-2xl font-bold text-[#012d1d] mb-2">2. Apply</h3>
                <p className="font-['Public_Sans'] text-[#414844] max-w-xs">
                  Complete our streamlined application process once. We help you gather all necessary documentation.
                </p>
              </div>
              <div className="flex flex-col items-center">
                <div className="w-20 h-20 bg-[#1b4332] text-[#c1ecd4] rounded-full flex items-center justify-center mb-4 shadow-md">
                  <span className="material-symbols-outlined text-4xl">vpn_key</span>
                </div>
                <h3 className="font-['Public_Sans'] text-2xl font-bold text-[#012d1d] mb-2">3. Move In</h3>
                <p className="font-['Public_Sans'] text-[#414844] max-w-xs">
                  Receive support during your transition and enjoy your new, secure home with ongoing community resources.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Contact Section */}
        <section id="contact" className="max-w-7xl mx-auto px-6 md:px-12 py-12">
          <Card className="p-8 border border-[#c1c8c2]">
            <h2 className="font-['Public_Sans'] text-3xl md:text-4xl font-bold text-[#012d1d] mb-6">
              Get In Touch
            </h2>
            <form onSubmit={handleContactSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-['Public_Sans'] font-bold text-[#012d1d] mb-2">
                  Name
                </label>
                <Input
                  value={contactForm.name}
                  onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                  placeholder="Your name"
                  className="border-[#c1c8c2]"
                />
              </div>
              <div>
                <label className="block text-sm font-['Public_Sans'] font-bold text-[#012d1d] mb-2">
                  Email
                </label>
                <Input
                  type="email"
                  value={contactForm.email}
                  onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                  placeholder="your@email.com"
                  className="border-[#c1c8c2]"
                />
              </div>
              <div>
                <label className="block text-sm font-['Public_Sans'] font-bold text-[#012d1d] mb-2">
                  Message
                </label>
                <Textarea
                  value={contactForm.message}
                  onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                  placeholder="Tell us how we can help..."
                  rows={4}
                  className="border-[#c1c8c2]"
                />
              </div>
              <Button
                type="submit"
                disabled={submittingContact}
                className="w-full bg-[#012d1d] hover:bg-[#0a1f15] text-white font-['Public_Sans'] font-bold"
              >
                {submittingContact ? (
                  <>
                    <Loader2 className="mr-2 animate-spin" size={18} />
                    Sending...
                  </>
                ) : (
                  "Send Message"
                )}
              </Button>
            </form>
          </Card>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-zinc-50 dark:bg-zinc-900 border-t border-zinc-200 dark:border-zinc-800 mt-12">
        <div className="w-full py-12 px-6 md:px-12 flex flex-col md:flex-row justify-between items-start gap-12 max-w-7xl mx-auto">
          <div className="space-y-4 max-w-sm">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[#1B4332] dark:text-emerald-500">
                home_work
              </span>
              <span className="font-['Public_Sans'] font-bold text-lg text-[#1B4332] dark:text-emerald-500">
                LOW INCOME ORGANIZATION
              </span>
            </div>
            <p className="font-['Public_Sans'] text-sm text-zinc-600 dark:text-zinc-400">
              Dedicated to providing dignified housing solutions and building stronger communities through accessibility and empathy.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-8">
            <div className="flex flex-col gap-3">
              <span className="font-['Public_Sans'] font-bold text-[#012d1d]">Quick Links</span>
              <a className="font-['Public_Sans'] text-sm text-zinc-500 hover:text-[#1B4332] transition-all" href="#listings">
                Find Housing
              </a>
              <a className="font-['Public_Sans'] text-sm text-zinc-500 hover:text-[#1B4332] transition-all" href="#contact">
                Contact
              </a>
            </div>
            <div className="flex flex-col gap-3">
              <span className="font-['Public_Sans'] font-bold text-[#012d1d]">Support</span>
              <a className="font-['Public_Sans'] text-sm text-zinc-500 hover:text-[#1B4332] transition-all" href="#">
                Privacy Policy
              </a>
              <a className="font-['Public_Sans'] text-sm text-zinc-500 hover:text-[#1B4332] transition-all" href="#">
                Help Center
              </a>
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-6 md:px-12 py-6 border-t border-zinc-200 dark:border-zinc-800 flex flex-col md:flex-row justify-between items-center gap-4">
          <span className="font-['Public_Sans'] text-sm text-zinc-600 dark:text-zinc-400">
            © 2024 LOW INCOME ORGANIZATION. All rights reserved.
          </span>
        </div>
      </footer>
    </div>
  );
}
