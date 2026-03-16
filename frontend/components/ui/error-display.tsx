'use client';

import { AlertCircle, RefreshCw, WifiOff, Lock, FileQuestion, ServerCrash } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { ProcessedError, ErrorCategory } from '@/lib/api/types/errors';
import { cn } from '@/lib/utils';

interface ErrorDisplayProps {
  error: ProcessedError | Error | string | null;
  onRetry?: () => void;
  className?: string;
  variant?: 'alert' | 'inline' | 'card';
  showIcon?: boolean;
  showRetry?: boolean;
}

const CATEGORY_ICONS: Record<ErrorCategory, typeof AlertCircle> = {
  validation: AlertCircle,
  authentication: Lock,
  authorization: Lock,
  not_found: FileQuestion,
  conflict: AlertCircle,
  rate_limit: AlertCircle,
  server: ServerCrash,
  network: WifiOff,
};

const CATEGORY_COLORS: Record<ErrorCategory, string> = {
  validation: 'text-amber-500',
  authentication: 'text-red-500',
  authorization: 'text-red-500',
  not_found: 'text-muted-foreground',
  conflict: 'text-amber-500',
  rate_limit: 'text-amber-500',
  server: 'text-red-500',
  network: 'text-orange-500',
};

/**
 * Componente para mostrar errores de forma consistente en la UI
 */
export function ErrorDisplay({
  error,
  onRetry,
  className,
  variant = 'alert',
  showIcon = true,
  showRetry = true,
}: ErrorDisplayProps) {
  if (!error) return null;

  // Normalizar el error a ProcessedError
  const processedError: ProcessedError = normalizeError(error);
  const Icon = CATEGORY_ICONS[processedError.category];
  const iconColor = CATEGORY_COLORS[processedError.category];

  if (variant === 'inline') {
    return (
      <div className={cn('flex items-center gap-2 text-sm text-destructive', className)}>
        {showIcon && <Icon className={cn('h-4 w-4', iconColor)} />}
        <span>{processedError.message}</span>
        {showRetry && processedError.shouldRetry && onRetry && (
          <Button variant="ghost" size="sm" onClick={onRetry} className="h-6 px-2">
            <RefreshCw className="h-3 w-3" />
          </Button>
        )}
      </div>
    );
  }

  if (variant === 'card') {
    return (
      <div
        className={cn(
          'rounded-lg border bg-card p-6 text-center',
          className
        )}
      >
        {showIcon && (
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
            <Icon className={cn('h-6 w-6', iconColor)} />
          </div>
        )}
        <h3 className="mb-2 text-lg font-semibold">{processedError.title}</h3>
        <p className="mb-4 text-muted-foreground">{processedError.message}</p>
        {processedError.details && processedError.details.length > 0 && (
          <ul className="mb-4 text-left text-sm text-muted-foreground">
            {processedError.details.map((detail, index) => (
              <li key={index} className="ml-4 list-disc">
                {detail}
              </li>
            ))}
          </ul>
        )}
        {showRetry && onRetry && (
          <Button onClick={onRetry} variant="outline">
            <RefreshCw className="mr-2 h-4 w-4" />
            Reintentar
          </Button>
        )}
      </div>
    );
  }

  // Default: Alert variant
  return (
    <Alert variant="destructive" className={className}>
      {showIcon && <Icon className="h-4 w-4" />}
      <AlertTitle>{processedError.title}</AlertTitle>
      <AlertDescription className="flex flex-col gap-2">
        <span>{processedError.message}</span>
        {processedError.details && processedError.details.length > 0 && (
          <ul className="text-sm">
            {processedError.details.map((detail, index) => (
              <li key={index} className="ml-4 list-disc">
                {detail}
              </li>
            ))}
          </ul>
        )}
        {showRetry && processedError.shouldRetry && onRetry && (
          <Button
            variant="outline"
            size="sm"
            onClick={onRetry}
            className="mt-2 w-fit"
          >
            <RefreshCw className="mr-2 h-3 w-3" />
            Reintentar
          </Button>
        )}
      </AlertDescription>
    </Alert>
  );
}

/**
 * Normaliza diferentes tipos de errores a ProcessedError
 */
function normalizeError(error: ProcessedError | Error | string): ProcessedError {
  if (typeof error === 'string') {
    return {
      category: 'server',
      statusCode: 0,
      title: 'Error',
      message: error,
      shouldRetry: false,
    };
  }

  if (error instanceof Error) {
    return {
      category: 'server',
      statusCode: 0,
      title: 'Error',
      message: error.message,
      shouldRetry: false,
    };
  }

  // Ya es ProcessedError
  return error;
}

/**
 * Componente para mostrar estado de carga con error
 */
interface LoadingErrorStateProps {
  loading: boolean;
  error: ProcessedError | Error | string | null;
  onRetry?: () => void;
  children: React.ReactNode;
  loadingComponent?: React.ReactNode;
}

export function LoadingErrorState({
  loading,
  error,
  onRetry,
  children,
  loadingComponent,
}: LoadingErrorStateProps) {
  if (loading) {
    return loadingComponent || (
      <div className="flex items-center justify-center p-8">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (error) {
    return <ErrorDisplay error={error} onRetry={onRetry} variant="card" />;
  }

  return <>{children}</>;
}

/**
 * Componente para mostrar estado vacío
 */
interface EmptyStateProps {
  icon?: typeof AlertCircle;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  className?: string;
}

export function EmptyState({
  icon: Icon = FileQuestion,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-center justify-center p-8 text-center', className)}>
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-muted">
        <Icon className="h-6 w-6 text-muted-foreground" />
      </div>
      <h3 className="mb-2 text-lg font-semibold">{title}</h3>
      {description && (
        <p className="mb-4 max-w-sm text-muted-foreground">{description}</p>
      )}
      {action && (
        <Button onClick={action.onClick}>{action.label}</Button>
      )}
    </div>
  );
}
