import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Loader2, Plus, Edit2, Trash2, X, ChevronLeft } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { toast } from "sonner";

interface ListingForm {
  id?: number;
  address: string;
  city: string;
  province: string;
  postalCode: string;
  price: number;
  bedrooms: number;
  bathrooms: number;
  squareFeet: number;
  description: string;
  availability: "available" | "taken";
  images: string;
}

export default function AdminPanel() {
  const [, setLocation] = useLocation();
  const { user, isAuthenticated } = useAuth();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [imageInput, setImageInput] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [form, setForm] = useState<ListingForm>({
    address: "",
    city: "",
    province: "",
    postalCode: "",
    price: 0,
    bedrooms: 0,
    bathrooms: 0,
    squareFeet: 0,
    description: "",
    availability: "available",
    images: "",
  });

  const { data: listings, isLoading: listingsLoading, refetch } = trpc.listings.list.useQuery();
  const createMutation = trpc.listings.create.useMutation();
  const updateMutation = trpc.listings.update.useMutation();
  const deleteMutation = trpc.listings.delete.useMutation();

  // Check authentication
  if (!isAuthenticated || user?.role !== "admin") {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background">
        <h1 className="text-2xl font-bold text-foreground mb-4">Access Denied</h1>
        <p className="text-muted-foreground mb-6">You must be an admin to access this panel.</p>
        <Button onClick={() => setLocation("/")} variant="outline">
          Back to Home
        </Button>
      </div>
    );
  }

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      // Read file as data URL for preview
      const reader = new FileReader();
      reader.onload = (event) => {
        const dataUrl = event.target?.result as string;
        setImageInput(dataUrl);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddImage = () => {
    if (!imageInput) {
      toast.error("Please provide an image URL or upload a file");
      return;
    }

    const currentImages = form.images ? JSON.parse(form.images) : [];
    const updatedImages = [...currentImages, imageInput];
    setForm({ ...form, images: JSON.stringify(updatedImages) });
    setImageInput("");
    setImageFile(null);
    toast.success("Image added");
  };

  const handleRemoveImage = (index: number) => {
    const currentImages = form.images ? JSON.parse(form.images) : [];
    const updatedImages = currentImages.filter((_: string, i: number) => i !== index);
    setForm({ ...form, images: JSON.stringify(updatedImages) });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (
      !form.address ||
      !form.city ||
      !form.province ||
      !form.postalCode ||
      form.price <= 0 ||
      form.bedrooms <= 0 ||
      form.bathrooms <= 0 ||
      form.squareFeet <= 0
    ) {
      toast.error("Please fill in all required fields");
      return;
    }

    try {
      if (editingId) {
        await updateMutation.mutateAsync({
          id: editingId,
          ...form,
        });
        toast.success("Listing updated successfully");
      } else {
        await createMutation.mutateAsync(form);
        toast.success("Listing created successfully");
      }

      // Reset form
      setForm({
        address: "",
        city: "",
        province: "",
        postalCode: "",
        price: 0,
        bedrooms: 0,
        bathrooms: 0,
        squareFeet: 0,
        description: "",
        availability: "available",
        images: "",
      });
      setShowForm(false);
      setEditingId(null);
      refetch();
    } catch (error) {
      toast.error("Failed to save listing");
    }
  };

  const handleEdit = (listing: any) => {
    setForm({
      id: listing.id,
      address: listing.address,
      city: listing.city,
      province: listing.province,
      postalCode: listing.postalCode,
      price: listing.price,
      bedrooms: listing.bedrooms,
      bathrooms: listing.bathrooms,
      squareFeet: listing.squareFeet,
      description: listing.description || "",
      availability: listing.availability,
      images: listing.images || "",
    });
    setEditingId(listing.id);
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this listing?")) return;

    try {
      await deleteMutation.mutateAsync({ id });
      toast.success("Listing deleted successfully");
      refetch();
    } catch (error) {
      toast.error("Failed to delete listing");
    }
  };

  const currentImages = form.images ? JSON.parse(form.images) : [];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-card border-b border-border shadow-sm">
        <div className="container max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-primary">Admin Panel</h1>
          <Button
            variant="ghost"
            onClick={() => setLocation("/")}
            className="flex items-center gap-2"
          >
            <ChevronLeft size={20} />
            Back to Site
          </Button>
        </div>
      </header>

      <div className="container max-w-7xl mx-auto px-4 py-8">
        {/* Add Listing Button */}
        {!showForm && (
          <Button
            onClick={() => {
              setShowForm(true);
              setEditingId(null);
              setForm({
                address: "",
                city: "",
                province: "",
                postalCode: "",
                price: 0,
                bedrooms: 0,
                bathrooms: 0,
                squareFeet: 0,
                description: "",
                availability: "available",
                images: "",
              });
            }}
            className="mb-8 bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            <Plus size={20} className="mr-2" />
            Add New Listing
          </Button>
        )}

        {/* Form Section */}
        {showForm && (
          <Card className="p-8 mb-8 border border-border">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-foreground">
                {editingId ? "Edit Listing" : "Add New Listing"}
              </h2>
              <button
                onClick={() => {
                  setShowForm(false);
                  setEditingId(null);
                }}
                className="text-muted-foreground hover:text-foreground"
              >
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Basic Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Address *
                  </label>
                  <Input
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    placeholder="123 Main Street"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    City *
                  </label>
                  <Input
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    placeholder="Toronto"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Province *
                  </label>
                  <Input
                    value={form.province}
                    onChange={(e) => setForm({ ...form, province: e.target.value })}
                    placeholder="Ontario"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Postal Code *
                  </label>
                  <Input
                    value={form.postalCode}
                    onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
                    placeholder="M5V 3A8"
                  />
                </div>
              </div>

              {/* Property Details */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Monthly Rent ($) *
                  </label>
                  <Input
                    type="number"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: parseInt(e.target.value) || 0 })}
                    placeholder="1500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Bedrooms *
                  </label>
                  <Input
                    type="number"
                    value={form.bedrooms}
                    onChange={(e) => setForm({ ...form, bedrooms: parseInt(e.target.value) || 0 })}
                    placeholder="2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Bathrooms *
                  </label>
                  <Input
                    type="number"
                    value={form.bathrooms}
                    onChange={(e) => setForm({ ...form, bathrooms: parseInt(e.target.value) || 0 })}
                    placeholder="1"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Square Feet *
                  </label>
                  <Input
                    type="number"
                    value={form.squareFeet}
                    onChange={(e) => setForm({ ...form, squareFeet: parseInt(e.target.value) || 0 })}
                    placeholder="800"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Description
                </label>
                <Textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Property description..."
                  rows={4}
                />
              </div>

              {/* Availability */}
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Availability *
                </label>
                <select
                  value={form.availability}
                  onChange={(e) =>
                    setForm({ ...form, availability: e.target.value as "available" | "taken" })
                  }
                  className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="available">available</option>
                  <option value="taken">taken</option>
                </select>
              </div>

              {/* Image Upload */}
              <div className="border-t border-border pt-6">
                <h3 className="text-lg font-semibold text-foreground mb-4">Images</h3>

                <div className="space-y-4">
                  {/* Image URL Input */}
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Image URL
                    </label>
                    <div className="flex gap-2">
                      <Input
                        value={imageInput}
                        onChange={(e) => setImageInput(e.target.value)}
                        placeholder="https://example.com/image.jpg"
                      />
                      <Button
                        type="button"
                        onClick={handleAddImage}
                        variant="outline"
                        className="border-primary text-primary"
                      >
                        Add URL
                      </Button>
                    </div>
                  </div>

                  {/* File Upload */}
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Or Upload Image
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageFileChange}
                        className="flex-1 px-3 py-2 border border-border rounded-md bg-background text-foreground"
                      />
                      <Button
                        type="button"
                        onClick={handleAddImage}
                        variant="outline"
                        className="border-primary text-primary"
                      >
                        Add File
                      </Button>
                    </div>
                  </div>

                  {/* Image Gallery */}
                  {currentImages.length > 0 && (
                    <div>
                      <p className="text-sm font-medium text-foreground mb-2">
                        Added Images ({currentImages.length})
                      </p>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {currentImages.map((img: string, idx: number) => (
                          <div key={idx} className="relative group">
                            <img
                              src={img}
                              alt={`Preview ${idx}`}
                              className="w-full h-24 object-cover rounded-lg border border-border"
                            />
                            <button
                              type="button"
                              onClick={() => handleRemoveImage(idx)}
                              className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-lg"
                            >
                              <X size={20} className="text-white" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="flex gap-4 pt-6 border-t border-border">
                <Button
                  type="submit"
                  className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground"
                >
                  {editingId ? "Update Listing" : "Create Listing"}
                </Button>
                <Button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingId(null);
                  }}
                  variant="outline"
                  className="flex-1"
                >
                  Cancel
                </Button>
              </div>
            </form>
          </Card>
        )}

        {/* Listings Table */}
        {!showForm && (
          <Card className="border border-border overflow-hidden">
            <div className="p-6 border-b border-border">
              <h2 className="text-2xl font-bold text-foreground">
                Listings ({listings?.length || 0})
              </h2>
            </div>

            {listingsLoading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="animate-spin text-primary" size={32} />
              </div>
            ) : listings && listings.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-muted border-b border-border">
                    <tr>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">
                        Address
                      </th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">
                        City
                      </th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">
                        Price
                      </th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">
                        Beds/Baths
                      </th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {listings.map((listing: any) => (
                      <tr key={listing.id} className="border-b border-border hover:bg-muted/50">
                        <td className="px-6 py-4 text-sm text-foreground">{listing.address}</td>
                        <td className="px-6 py-4 text-sm text-foreground">{listing.city}</td>
                        <td className="px-6 py-4 text-sm text-foreground">
                          ${listing.price.toLocaleString()}
                        </td>
                        <td className="px-6 py-4 text-sm text-foreground">
                          {listing.bedrooms}/{listing.bathrooms}
                        </td>
                        <td className="px-6 py-4 text-sm">
                          <Badge
                            className={
                              listing.availability === "available"
                                ? "bg-green-600 hover:bg-green-700"
                                : "bg-red-600 hover:bg-red-700"
                            }
                          >
                            {listing.availability === "available" ? "Available" : "Taken"}
                          </Badge>
                        </td>
                        <td className="px-6 py-4 text-sm flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleEdit(listing)}
                            className="border-primary text-primary hover:bg-primary/10"
                          >
                            <Edit2 size={16} />
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleDelete(listing.id)}
                          >
                            <Trash2 size={16} />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-6 text-center text-muted-foreground">
                No listings yet. Create your first listing!
              </div>
            )}
          </Card>
        )}
      </div>
    </div>
  );
}
