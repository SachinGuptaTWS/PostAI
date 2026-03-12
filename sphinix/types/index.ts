export type UserRole = "user" | "admin";

export type PostStatus = "pending" | "delivered" | "failed";

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}

export interface PostWithUser {
  id: number;
  userId: number | null;
  senderName: string | null;
  receiverName: string;
  department: string;
  address: string | null;
  city: string | null;
  state: string | null;
  pincode: string | null;
  status: string;
  imageUrl: string | null;
  deliveryDate: Date | null;
  createdAt: Date;
  updatedAt: Date;
  user?: {
    id: number;
    name: string;
    email: string;
    rollNumber: string | null;
    department: string | null;
  } | null;
}

export interface AiSuggestion {
  userId: number;
  name: string;
  rollNumber: string | null;
  department: string | null;
  reason: string;
}

export interface AiIdentifyResult {
  extractedName: string | null;
  extractedAddress: string | null;
  extractedDepartment: string | null;
  extractedPincode: string | null;
  matchedUser: {
    id: number;
    name: string;
    rollNumber: string | null;
    department: string | null;
  } | null;
  confidence: "high" | "medium" | "low" | "none";
  suggestions: AiSuggestion[];
  /** Address details from Indian Postal API when extractedPincode was used (api.postalpincode.in) */
  resolvedAddressFromPincode?: string | null;
  /** PIN code from Indian Postal API when address/post office name was used (api.postalpincode.in) */
  resolvedPincodeFromAddress?: string | null;
}

export interface NotificationItem {
  id: number;
  userId: number;
  postId: number | null;
  message: string;
  isRead: boolean;
  createdAt: Date;
}
