import { useState, type ChangeEvent, type FormEvent } from 'react';
import { COMPLAINT_CATEGORIES, createComplaint } from '../services/api';
import type {
  Citizen,
  ComplaintCategory,
  ComplaintPriority,
  PageRoute,
} from '../types/portal';

interface RegisterComplaintPageProps {
  citizen: Citizen;
  token: string;
  onNavigate: (page: PageRoute) => void;
}

export function RegisterComplaintPage({
  citizen,
  token,
  onNavigate,
}: RegisterComplaintPageProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ComplaintCategory>('Road Maintenance');
  const [priority, setPriority] = useState<ComplaintPriority>('Medium');
  const [location, setLocation] = useState('');
  const [ward, setWard] = useState(citizen.ward || '');
  const [description, setDescription] = useState('');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string>('');
  const [error, setError] = useState('');
  const [submittedRef, setSubmittedRef] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handlePhotoChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError('Photograph size must be under 5MB.');
        return;
      }
      setPhotoFile(file);
      setError('');
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleReset = () => {
    setTitle('');
    setCategory('Road Maintenance');
    setPriority('Medium');
    setLocation('');
    setWard(citizen.ward || '');
    setDescription('');
    setPhotoFile(null);
    setPhotoPreview('');
    setError('');
    setSubmittedRef('');
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setSubmittedRef('');

    if (!title.trim() || !location.trim() || !ward.trim() || !description.trim()) {
      setError('Please fill out all required complaint fields.');
      return;
    }

    if (description.trim().length < 10) {
      setError('Please provide a clearer description (at least 10 characters).');
      return;
    }

    setSubmitting(true);
    try {
      const response = await createComplaint(
        citizen,
        {
          title,
          category,
          priority,
          location,
          ward,
          description,
        },
        token
      );

      if (!response.success || !response.data) {
        setError(response.message || 'Unable to submit complaint.');
        return;
      }

      setSubmittedRef(response.data.referenceCode);
      setTitle('');
      setLocation('');
      setDescription('');
      setPhotoFile(null);
      setPhotoPreview('');
      setPriority('Medium');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="border border-slate-200 rounded p-6 sm:p-8 bg-white">
        <div className="border-b border-slate-200 pb-4">
          <h1 className="text-2xl font-bold text-slate-900">Register Complaint</h1>
          <p className="mt-1 text-sm text-slate-600">
            Submit a local civic issue with location and photographic evidence for municipal review.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-5 p-3 text-sm text-red-800 bg-red-50 border border-red-200 rounded"
          >
            {error}
          </div>
        )}

        {submittedRef && (
          <div
            role="status"
            className="mt-5 p-4 text-sm text-emerald-900 bg-emerald-50 border border-emerald-200 rounded flex flex-wrap items-center justify-between gap-3"
          >
            <div>
              <p className="font-semibold">Complaint submitted successfully.</p>
              <p className="mt-0.5">
                Unique Tracking Reference ID:{' '}
                <span className="font-mono font-semibold">{submittedRef}</span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('my-complaints')}
              className="px-3 py-1.5 text-sm font-medium text-emerald-900 bg-white border border-emerald-300 rounded hover:bg-emerald-100 cursor-pointer"
            >
              View My Complaints
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
          <div>
            <label htmlFor="cmp-title" className="block text-sm font-medium text-slate-700">
              Complaint Title <span className="text-red-600">*</span>
            </label>
            <input
              id="cmp-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Brief summary of the issue (e.g. Broken water main on 4th Street)"
              className="mt-1 w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded focus:outline-none focus:border-blue-700"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="cmp-category" className="block text-sm font-medium text-slate-700">
                Complaint Category <span className="text-red-600">*</span>
              </label>
              <select
                id="cmp-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as ComplaintCategory)}
                className="mt-1 w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded focus:outline-none focus:border-blue-700"
              >
                {COMPLAINT_CATEGORIES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="cmp-priority" className="block text-sm font-medium text-slate-700">
                Urgency / Priority
              </label>
              <select
                id="cmp-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as ComplaintPriority)}
                className="mt-1 w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded focus:outline-none focus:border-blue-700"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="cmp-location" className="block text-sm font-medium text-slate-700">
                Location / Address <span className="text-red-600">*</span>
              </label>
              <input
                id="cmp-location"
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Street name, junction, or house/plot address"
                className="mt-1 w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded focus:outline-none focus:border-blue-700"
              />
            </div>

            <div>
              <label htmlFor="cmp-ward" className="block text-sm font-medium text-slate-700">
                Ward Number <span className="text-red-600">*</span>
              </label>
              <input
                id="cmp-ward"
                type="text"
                required
                value={ward}
                onChange={(e) => setWard(e.target.value)}
                placeholder="e.g. Ward 4"
                className="mt-1 w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded focus:outline-none focus:border-blue-700"
              />
            </div>
          </div>

          <div>
            <label htmlFor="cmp-description" className="block text-sm font-medium text-slate-700">
              Description <span className="text-red-600">*</span>
            </label>
            <textarea
              id="cmp-description"
              rows={4}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the issue clearly, including how long it has persisted and any safety impact."
              className="mt-1 w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded focus:outline-none focus:border-blue-700"
            />
          </div>

          <div>
            <label htmlFor="cmp-photo" className="block text-sm font-medium text-slate-700">
              Photograph Upload (Optional)
            </label>
            <input
              id="cmp-photo"
              type="file"
              accept="image/*"
              onChange={handlePhotoChange}
              className="mt-1 w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
            />
            {photoPreview && (
              <div className="mt-3 relative w-36 h-36 border border-slate-200 rounded overflow-hidden">
                <img
                  src={photoPreview}
                  alt="Complaint evidence preview"
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => {
                    setPhotoFile(null);
                    setPhotoPreview('');
                  }}
                  className="absolute top-1 right-1 bg-slate-900/80 text-white text-xs px-1.5 py-0.5 rounded hover:bg-slate-900"
                >
                  Remove
                </button>
              </div>
            )}
          </div>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 text-sm font-medium text-white bg-blue-700 rounded hover:bg-blue-800 disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'Submitting...' : 'Submit Complaint'}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded hover:bg-slate-50 cursor-pointer"
            >
              Reset Form
            </button>
            <button
              type="button"
              onClick={() => onNavigate('citizen-dashboard')}
              className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded hover:bg-slate-50 cursor-pointer"
            >
              Dashboard
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
