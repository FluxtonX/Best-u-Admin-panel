export interface VerificationRequest {
  id: string; // user doc id
  userId: string;
  userName?: string;
  userEmail?: string;
  type: 'student' | 'gym';
  idNumber: string;
  idPhotoUrl?: string | null;
  status: 'pending' | 'verified' | 'rejected';
  submittedAt?: any;
  reviewedAt?: any;
  reviewNote?: string;
}

export interface AdminUser {
  email: string;
  uid: string;
}

export interface VerifiedUser {
  id: string;
  email: string;
  name: string;
  type: string;
  idNumber: string;
  verifiedAt: any;
  subscriptionStatus: string;
}

export interface AppUser {
  id: string;
  name: string;
  email: string;
  photoUrl?: string;
  phone?: string;
  age?: number;
  gender?: string;
  height?: string | number;
  weight?: string | number;
  startingWeight?: string | number;
  targetWeight?: string | number;
  goal?: string;
  goals?: string[];
  fitnessLevel?: string;
  dietaryPreference?: string;
  streak?: number;
  onboardingCompleted?: boolean;
  subscriptionStatus?: string;
  verificationStatus?: 'pending' | 'verified' | 'rejected' | 'none' | 'unverified';
  userType?: 'student' | 'gym' | 'standard' | string;
  idNumber?: string;
  idPhotoUrl?: string;
  createdAt?: any;
  updatedAt?: any;
}
