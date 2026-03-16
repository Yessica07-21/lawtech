'use client';

import { Tag } from '@/lib/types';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TagBadgeProps {
  tag: Tag;
  size?: 'small' | 'medium';
  removable?: boolean;
  onRemove?: () => void;
}

export function TagBadge({ tag, size = 'medium', removable = false, onRemove }: TagBadgeProps) {
  // Adjust text color based on background color brightness
  const getTextColor = (hexColor: string) => {
    // Remove # if present
    const hex = hexColor.replace('#', '');
    const r = parseInt(hex.substr(0, 2), 16);
    const g = parseInt(hex.substr(2, 2), 16);
    const b = parseInt(hex.substr(4, 2), 16);

    // Calculate perceived brightness
    const brightness = (r * 299 + g * 587 + b * 114) / 1000;

    return brightness > 155 ? '#000000' : '#FFFFFF';
  };

  const textColor = getTextColor(tag.color);

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full font-medium transition-colors',
        size === 'small' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-sm',
        removable && 'pr-1'
      )}
      style={{
        backgroundColor: tag.color,
        color: textColor,
      }}
    >
      {tag.name}
      {removable && onRemove && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className={cn(
            'rounded-full hover:bg-black/10 dark:hover:bg-white/10 transition-colors',
            size === 'small' ? 'p-0.5' : 'p-1'
          )}
        >
          <X className={size === 'small' ? 'h-2.5 w-2.5' : 'h-3 w-3'} />
        </button>
      )}
    </span>
  );
}
