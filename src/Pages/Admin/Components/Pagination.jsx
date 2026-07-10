const perPageOptions = [5, 10, 25];

const Pagination = ({ page, totalPages, limit, onPageChange, onLimitChange }) => {
  return (
    <div className="flex flex-wrap gap-3 justify-between items-center mt-4">
      <div className="flex items-center gap-2">
        <span className="text-sm text-gray-600">
          Halaman {page} dari {totalPages}
        </span>
        <select
          value={limit}
          onChange={(e) => onLimitChange(Number(e.target.value))}
          className="border px-2 py-1 rounded text-sm"
        >
          {perPageOptions.map((n) => (
            <option key={n} value={n}>{n} / halaman</option>
          ))}
        </select>
      </div>
      <div className="flex gap-2">
        <button
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className="px-3 py-1 bg-gray-200 rounded text-sm hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Prev
        </button>
        <button
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          className="px-3 py-1 bg-gray-200 rounded text-sm hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default Pagination;
