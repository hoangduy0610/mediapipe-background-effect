interface ErrorStateProps {
    error: string;
    onRetry: () => void;
}

export const ErrorState = ({ error, onRetry }: ErrorStateProps) => {
    return (
        <div className="absolute inset-0 flex items-center justify-center bg-red-50 rounded-lg">
            <div className="text-center p-4">
                <div className="text-4xl mb-2">⚠️</div>
                <h3 className="text-red-600 font-semibold mb-2">Error</h3>
                <p className="text-sm text-red-500 mb-4 max-w-md">{error}</p>
                <button
                    onClick={onRetry}
                    className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
                >
                    Retry
                </button>
            </div>
        </div>
    );
};
