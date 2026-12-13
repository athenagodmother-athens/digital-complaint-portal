
import { createClient } from '@supabase/supabase-js';
import type {
  AdminUser,
  ApiResponse,
  AuthSession,
  Citizen,
  CitizenRegistrationPayload,
  Complaint,
  ComplaintCategory,
  ComplaintSummary,
  CreateComplaintPayload,
  LoginPayload,
  UpdateComplaintPayload,
} from '../types/portal';

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

export const COMPLAINT_CATEGORIES: ComplaintCategory[] = [
  'Road Maintenance',
  'Waste Management',
  'Water Supply',
  'Streetlight Problems',
  'Other Issues',
];

const fail = <T>(message: string): ApiResponse<T> => ({
  success: false,
  message,
});

function mapCitizen(row: any): Citizen {
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    phone: row.phone,
    address: row.address,
    ward: row.ward,
    createdAt: row.created_at,
  };
}

function mapComplaint(row: any): Complaint {
  return {
    id: row.id,
    referenceCode: row.reference_code,
    citizenId: row.citizen_id,
    citizenName: row.citizen_name,
    citizenPhone: row.citizen_phone,
    title: row.title,
    category: row.category,
    location: row.location,
    ward: row.ward,
    priority: row.priority,
    description: row.description,
    status: row.status,
    adminRemarks: row.admin_remarks || '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function getSavedSession(): AuthSession | null {
  try {
    const value = localStorage.getItem('dcp_session_v1');
    return value ? JSON.parse(value) : null;
  } catch {
    return null;
  }
}

export function saveSession(session: AuthSession | null): void {
  if (session) {
    localStorage.setItem('dcp_session_v1', JSON.stringify(session));
  } else {
    localStorage.removeItem('dcp_session_v1');
    void supabase.auth.signOut();
  }
}

export function computeComplaintSummary(
  complaints: Complaint[]
): ComplaintSummary {
  return complaints.reduce(
    (acc, item) => {
      acc.total++;
      if (
        ['Submitted', 'Pending', 'Under Review', 'Assigned'].includes(item.status)
      ) acc.pending++;
      else if (item.status === 'In Progress') acc.inProgress++;
      else if (item.status === 'Resolved') acc.resolved++;
      else if (item.status === 'Rejected') acc.rejected++;
      return acc;
    },
    { total: 0, pending: 0, inProgress: 0, resolved: 0, rejected: 0 }
  );
}

export async function registerCitizen(
  payload: CitizenRegistrationPayload
): Promise<ApiResponse<Citizen>> {
  try {
    const { data, error } = await supabase.auth.signUp({
      email: payload.email.trim().toLowerCase(),
      password: payload.password,
    });
    if (error) return fail(error.message);
    if (!data.user) return fail('Registration failed.');

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .insert({
        user_id: data.user.id,
        full_name: payload.fullName.trim(),
        email: payload.email.trim().toLowerCase(),
        phone: payload.phone.trim(),
        address: payload.address.trim(),
        ward: payload.ward.trim(),
        role: 'citizen',
      })
      .select()
      .single();

    if (profileError) return fail(profileError.message);
    return {
      success: true,
      data: mapCitizen(profile),
      message: 'Registration completed successfully.',
    };
  } catch (error) {
    return fail(error instanceof Error ? error.message : 'Registration failed.');
  }
}

async function authenticate(
  payload: LoginPayload,
  requiredRole: 'citizen' | 'admin'
): Promise<ApiResponse<AuthSession>> {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: payload.identifier.trim().toLowerCase(),
      password: payload.password,
    });
    if (error) return fail(error.message);
   if (!data.user || !data.session) {
  return fail('Login failed. Please check your credentials.');
}

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', data.user.id)
      .single();

   if (profileError) {
  return fail('Profile error: ' + profileError.message);
}

if (!profile) {
  return fail('No profile found for logged-in user ID: ' + data.user.id);
}

    if (profile.role !== requiredRole) {
      await supabase.auth.signOut();
      return fail('You are not authorized to access this login.');
    }

    const user = requiredRole === 'citizen'
      ? mapCitizen(profile)
      : {
          id: profile.id,
          fullName: profile.full_name,
          email: profile.email,
          department: 'Gram Panchayat Administration',
        };

    const session = {
      role: requiredRole,
      token: data.session.access_token,
      user,
    } as AuthSession;

    localStorage.setItem('dcp_session_v1', JSON.stringify(session));
    return { success: true, data: session };
  } catch (error) {
    return fail(error instanceof Error ? error.message : 'Login failed.');
  }
}

export function loginCitizen(payload: LoginPayload) {
  return authenticate(payload, 'citizen');
}

export function loginAdmin(payload: LoginPayload) {
  return authenticate(payload, 'admin');
}

export async function fetchCitizenComplaints(
  citizenId: number,
  _token?: string
): Promise<ApiResponse<Complaint[]>> {
  const { data, error } = await supabase
    .from('complaints')
    .select('*')
    .eq('citizen_id', citizenId)
    .order('created_at', { ascending: false });

  if (error) return fail(error.message);
  return { success: true, data: (data || []).map(mapComplaint) };
}

export async function fetchAllComplaints(
  _token?: string
): Promise<ApiResponse<Complaint[]>> {
  const { data, error } = await supabase
    .from('complaints')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) return fail(error.message);
  return { success: true, data: (data || []).map(mapComplaint) };
}

export async function createComplaint(
  citizen: Citizen,
  payload: CreateComplaintPayload,
  _token?: string
): Promise<ApiResponse<Complaint>> {
  const referenceCode = `CMP-${new Date().getFullYear()}-${Date.now()
    .toString().slice(-6)}`;

  const { data, error } = await supabase
    .from('complaints')
    .insert({
      reference_code: referenceCode,
      citizen_id: citizen.id,
      citizen_name: citizen.fullName,
      citizen_phone: citizen.phone,
      title: payload.title.trim(),
      category: payload.category,
      location: payload.location.trim(),
      ward: payload.ward.trim(),
      priority: payload.priority,
      description: payload.description.trim(),
      status: 'Submitted',
      admin_remarks: '',
    })
    .select()
    .single();

  if (error) return fail(error.message);
  return {
    success: true,
    data: mapComplaint(data),
    message: `Complaint ${referenceCode} submitted successfully.`,
  };
}

export async function updateComplaintStatus(
  payload: UpdateComplaintPayload,
  _token?: string
): Promise<ApiResponse<Complaint>> {
  const { data, error } = await supabase
    .from('complaints')
    .update({
      status: payload.status,
      admin_remarks: payload.adminRemarks.trim(),
      updated_at: new Date().toISOString(),
    })
    .eq('id', payload.complaintId)
    .select()
    .single();

  if (error) return fail(error.message);
  return {
    success: true,
    data: mapComplaint(data),
    message: `Complaint updated to ${payload.status}.`,
  };
}

export async function fetchPublicSummary(): Promise<ComplaintSummary> {
  const { data, error } = await supabase
    .from('complaints')
    .select('status');

  if (error) {
    return { total: 0, pending: 0, inProgress: 0, resolved: 0, rejected: 0 };
  }

  return computeComplaintSummary(
    (data || []).map((row: any) => ({ status: row.status })) as Complaint[]
  );
}
