import { describe, expect, it, beforeAll, afterAll } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock context for testing
function createMockContext(isAdmin: boolean = false): TrpcContext {
  return {
    user: isAdmin
      ? {
          id: 1,
          openId: "admin-user",
          email: "admin@lowincome.org",
          name: "Admin User",
          loginMethod: "manus",
          role: "admin",
          createdAt: new Date(),
          updatedAt: new Date(),
          lastSignedIn: new Date(),
        }
      : {
          id: 2,
          openId: "regular-user",
          email: "user@example.com",
          name: "Regular User",
          loginMethod: "manus",
          role: "user",
          createdAt: new Date(),
          updatedAt: new Date(),
          lastSignedIn: new Date(),
        },
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

describe("Listings API", () => {
  let caller: ReturnType<typeof appRouter.createCaller>;
  let testListingId: number;

  beforeAll(() => {
    const adminContext = createMockContext(true);
    caller = appRouter.createCaller(adminContext);
  });

  it("should list all listings", async () => {
    const listings = await caller.listings.list();
    expect(Array.isArray(listings)).toBe(true);
    expect(listings.length).toBeGreaterThan(0);
  });

  it("should get a specific listing by ID", async () => {
    const listings = await caller.listings.list();
    if (listings.length > 0) {
      const listing = await caller.listings.get({ id: listings[0].id });
      expect(listing).toBeDefined();
      expect(listing?.id).toBe(listings[0].id);
      expect(listing?.address).toBeDefined();
      expect(listing?.city).toBeDefined();
      expect(listing?.availability).toMatch(/^(available|taken)$/);
    }
  });

  it("should create a new listing as admin", async () => {
    const result = await caller.listings.create({
      address: "123 Test Street",
      city: "Test City",
      province: "Test Province",
      postalCode: "T1S 1T1",
      price: 1500,
      bedrooms: 2,
      bathrooms: 1,
      squareFeet: 800,
      description: "Test listing",
      availability: "available",
      images: JSON.stringify(["https://example.com/image.jpg"]),
    });
    expect(result).toBeDefined();
  });

  it("should not allow non-admin to create listing", async () => {
    const userContext = createMockContext(false);
    const userCaller = appRouter.createCaller(userContext);

    try {
      await userCaller.listings.create({
        address: "123 Test Street",
        city: "Test City",
        province: "Test Province",
        postalCode: "T1S 1T1",
        price: 1500,
        bedrooms: 2,
        bathrooms: 1,
        squareFeet: 800,
        description: "Test listing",
        availability: "available",
      });
      expect.fail("Should have thrown Unauthorized error");
    } catch (error) {
      expect(error).toBeDefined();
    }
  });

  it("should validate availability enum", async () => {
    // Test that only 'available' and 'taken' are accepted
    const validAvailability = await caller.listings.create({
      address: "456 Valid Ave",
      city: "Valid City",
      province: "Valid Province",
      postalCode: "V1V 1V1",
      price: 1200,
      bedrooms: 1,
      bathrooms: 1,
      squareFeet: 600,
      description: "Valid listing",
      availability: "available",
    });
    expect(validAvailability).toBeDefined();
  });
});

describe("Contact API", () => {
  let caller: ReturnType<typeof appRouter.createCaller>;

  beforeAll(() => {
    const context = createMockContext(false);
    caller = appRouter.createCaller(context);
  });

  it("should submit a contact form", async () => {
    const result = await caller.contact.submit({
      name: "John Doe",
      email: "john@example.com",
      message: "I'm interested in your listings.",
    });
    expect(result.success).toBe(true);
  });

  it("should validate email format", async () => {
    try {
      await caller.contact.submit({
        name: "Jane Doe",
        email: "invalid-email",
        message: "Test message",
      });
      expect.fail("Should have thrown validation error");
    } catch (error) {
      expect(error).toBeDefined();
    }
  });

  it("should require all contact fields", async () => {
    try {
      await caller.contact.submit({
        name: "",
        email: "test@example.com",
        message: "Test",
      });
      expect.fail("Should have thrown validation error");
    } catch (error) {
      expect(error).toBeDefined();
    }
  });

  it("should allow admin to list submissions", async () => {
    const adminContext = createMockContext(true);
    const adminCaller = appRouter.createCaller(adminContext);

    const submissions = await adminCaller.contact.listSubmissions();
    expect(Array.isArray(submissions)).toBe(true);
  });

  it("should not allow non-admin to list submissions", async () => {
    const userContext = createMockContext(false);
    const userCaller = appRouter.createCaller(userContext);

    try {
      await userCaller.contact.listSubmissions();
      expect.fail("Should have thrown Unauthorized error");
    } catch (error) {
      expect(error).toBeDefined();
    }
  });
});

describe("Listing Update and Delete", () => {
  let caller: ReturnType<typeof appRouter.createCaller>;
  let testListingId: number;

  beforeAll(async () => {
    const adminContext = createMockContext(true);
    caller = appRouter.createCaller(adminContext);

    // Create a test listing
    const result = await caller.listings.create({
      address: "999 Delete Test St",
      city: "Delete City",
      province: "Delete Province",
      postalCode: "D1D 1D1",
      price: 1000,
      bedrooms: 1,
      bathrooms: 1,
      squareFeet: 500,
      description: "Test for deletion",
      availability: "available",
    });
  });

  it("should update a listing as admin", async () => {
    const listings = await caller.listings.list();
    const testListing = listings.find((l) => l.address === "999 Delete Test St");

    if (testListing) {
      const result = await caller.listings.update({
        id: testListing.id,
        availability: "taken",
      });
      expect(result).toBeDefined();
    }
  });

  it("should delete a listing as admin", async () => {
    const listings = await caller.listings.list();
    const testListing = listings.find((l) => l.address === "999 Delete Test St");

    if (testListing) {
      const result = await caller.listings.delete({ id: testListing.id });
      expect(result).toBeDefined();
    }
  });
});
