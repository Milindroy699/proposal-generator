export default function ProposalNotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Proposal not found</h1>
        <p className="text-gray-500">
          This proposal link may be invalid or has been removed.
        </p>
      </div>
    </div>
  );
}
