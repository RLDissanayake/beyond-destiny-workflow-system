import { Link } from 'react-router-dom';

// Temporary navigation destination. Replace with the Figma Task page when implemented.
export default function StaffTasks() {
  return (
    <section className="mx-auto max-w-2xl rounded-lg border border-[#A9A7BA] bg-white p-8 text-[#3B3A63] shadow-sm">
      <h2 className="text-xl font-semibold">Staff Tasks</h2>
      <p className="mt-3 text-sm">The dedicated Task page is not implemented yet. Your dashboard and profile are available.</p>
      <Link to="/staff" className="mt-6 inline-flex rounded-md bg-[#3B3A63] px-4 py-2 text-sm font-semibold text-white">Back to Dashboard</Link>
    </section>
  );
}
