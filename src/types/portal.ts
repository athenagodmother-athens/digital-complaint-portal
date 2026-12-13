export type PageRoute =
  | 'home'
  | 'citizen-register'
  | 'citizen-login'
  | 'citizen-dashboard'
  | 'register-complaint'
  | 'my-complaints'
  | 'admin-login'
  | 'admin-dashboard'
  | 'manage-complaints';

export type ComplaintCategory =
  | 'Road Maintenance'
  | 'Waste Management'
  | 'Water Supply'
  | 'Streetlight Problems'
  | 'Other Issues';

export type ComplaintPriority = 'Low' | 'Medium' | 'High';

export type ComplaintStatus =
  | 'Submitted'
  | 'Under Review'
  | 'Assigned'
  | 'In Progress'
  | 'Resolved'
  | 'Pending'
  | 'Rejected';

export interface Citizen {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  address: string;
  ward: string;
  createdAt: string;
}

export interface AdminUser {
  id: number;
  fullName: string;
  email: string;
  department: string;
}

export type AuthSession =
  | {
      role: 'citizen';
      token: string;
      user: Citizen;
    }
  | {
      role: 'admin';
      token: string;
      user: AdminUser;
    };

export interface Complaint {
  id: number;
  referenceCode: string;
  citizenId: number;
  citizenName: string;
  citizenPhone: string;
  title: string;
  category: ComplaintCategory;
  location: string;
  ward: string;
  priority: ComplaintPriority;
  description: string;
  status: ComplaintStatus;
  adminRemarks: string;
  createdAt: string;
  updatedAt: string;
}

export interface CitizenRegistrationPayload {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  ward: string;
  password: string;
}

export interface LoginPayload {
  identifier: string;
  password: string;
}

export interface CreateComplaintPayload {
  title: string;
  category: ComplaintCategory;
  location: string;
  ward: string;
  priority: ComplaintPriority;
  description: string;
}

export interface UpdateComplaintPayload {
  complaintId: number;
  status: ComplaintStatus;
  adminRemarks: string;
}

export interface ComplaintSummary {
  total: number;
  pending: number;
  inProgress: number;
  resolved: number;
  rejected: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
}
