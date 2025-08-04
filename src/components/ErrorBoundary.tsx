"use client";

import React from 'react';

interface ErrorBoundaryState {
    hasError: boolean;
    error?: Error;
}

interface ErrorBoundaryProps {
    children: React.ReactNode;
    fallback?: React.ComponentType<{ error: Error; retry: () => void }>;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
    constructor(props: ErrorBoundaryProps) {
        super(props);
        this.state = { hasError: false };
    }

    static getDerivedStateFromError(error: Error): ErrorBoundaryState {
        return { hasError: true, error };
    }

    componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
        console.error('Error Boundary caught an error:', error, errorInfo);
    }

    handleRetry = () => {
        this.setState({ hasError: false, error: undefined });
    };

    render() {
        if (this.state.hasError) {
            const FallbackComponent = this.props.fallback || DefaultErrorFallback;
            return (
                <FallbackComponent 
                    error={this.state.error || new Error('Unknown error')} 
                    retry={this.handleRetry}
                />
            );
        }

        return this.props.children;
    }
}

const DefaultErrorFallback = ({ error, retry }: { error: Error; retry: () => void }) => (
    <div className="flex flex-col items-center justify-center min-h-screen p-4">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md text-center">
            <div className="text-4xl mb-4">💥</div>
            <h2 className="text-xl font-semibold text-red-800 mb-2">
                Something went wrong
            </h2>
            <p className="text-red-600 mb-4 text-sm">
                {error.message || 'An unexpected error occurred'}
            </p>
            <button
                onClick={retry}
                className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
            >
                Try Again
            </button>
        </div>
    </div>
);
