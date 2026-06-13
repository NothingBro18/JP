import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4">
      <h1 className="text-6xl font-bold text-gray-300">404</h1>
      <p className="mt-2 text-lg text-gray-600">Page not found.</p>
      <Link to="/" className="mt-4 text-primary-600 underline hover:text-primary-800">
        Go home
      </Link>
    </div>
  );
}
