import { useParams } from 'react-router-dom';

export default function ApplicantsPage() {
  const { jobId } = useParams();
  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900">Applicants</h1>
      <p className="mt-2 text-gray-500">Applicants for job #{jobId} will go here.</p>
    </div>
  );
}
