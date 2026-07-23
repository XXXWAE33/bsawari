/**
 * Single source of UI strings. English only for now — to add Nepali (नेपाली),
 * create a parallel `np` map with the same keys and select by locale. Keeping
 * strings here (rather than inline) is what makes that a drop-in later.
 */

export const strings = {
  brand: "bSawari",
  tagline: "Delivery operations for Nepal",

  roles: {
    vendor: "Vendor",
    admin: "Admin",
    rider: "Rider",
  },

  auth: {
    login: "Log in",
    register: "Register your shop",
    logout: "Sign out",
    pendingApproval:
      "Your account is awaiting verification. We'll notify you once approved.",
    suspended: "Your account has been suspended.",
  },

  order: {
    statuses: {
      ORDERED: "Ordered",
      ASSIGNED: "Rider assigned",
      PICKED_UP: "Picked up",
      EN_ROUTE: "En route",
      DELIVERED: "Delivered",
      FAILED: "Failed",
      RETURNED: "Returned",
    },
    payment: {
      COD: "Cash on Delivery",
      ESEWA: "eSewa",
      KHALTI: "Khalti",
    },
  },

  product: {
    statuses: {
      PENDING_APPROVAL: "Pending approval",
      APPROVED: "Approved",
      REJECTED: "Rejected",
    },
  },

  common: {
    save: "Save",
    cancel: "Cancel",
    delete: "Delete",
    search: "Search",
    noResults: "No results",
  },
} as const;

export type Strings = typeof strings;
