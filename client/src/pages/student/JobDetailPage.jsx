import { useParams, Link } from 'react-router-dom';

export default function JobDetailPage() {
  const { id } = useParams();
  return (
    <div>
      <Link to="/student/jobs" className="text-sm text-primary-600 hover:underline">&larr; Back to jobs</Link>
      <h1 className="mt-2 text-2xl font-bold text-gray-900">Job Details</h1>
      <p className="mt-2 text-gray-500">Job #{id} details and apply button will go here.</p>
    </div>
  );
}
