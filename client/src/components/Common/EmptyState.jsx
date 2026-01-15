/**
 * EmptyState Component
 * Hiển thị khi không có dữ liệu
 */
const EmptyState = ({ 
  icon = '📦', 
  title = 'Không có dữ liệu', 
  message = '', 
  action 
}) => {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4">
      <div className="text-center max-w-md">
        {/* Icon */}
        <div className="text-6xl mb-4">{icon}</div>

        {/* Title */}
        <h3 className="text-xl font-semibold text-gray-800 mb-2">
          {title}
        </h3>

        {/* Message */}
        {message && (
          <p className="text-gray-600 mb-6">
            {message}
          </p>
        )}

        {/* Action Button */}
        {action && (
          <button
            onClick={action.onClick}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            {action.label}
          </button>
        )}
      </div>
    </div>
  );
};

export default EmptyState;
