import type { ButtonHTMLAttributes, CSSProperties, ReactNode } from 'react';
import { ARIA_LABELS, getIconUrl } from '../data/content';
import './ChunkyButton.css';

export type ChunkyVariant =
  | 'green'
  | 'yellow'
  | 'orange'
  | 'blue'
  | 'cream'
  | 'custom';

export type ChunkySize = 'nav' | 'fact' | 'food' | 'play' | 'action' | 'card';

interface ChunkyButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ChunkyVariant;
  size?: ChunkySize;
  shape?: 'rounded' | 'circle';
  speaking?: boolean;
  dimmed?: boolean;
  wobble?: boolean;
  checked?: boolean;
  customBg?: string;
  customBorder?: string;
  children: ReactNode;
}

export function ChunkyButton({
  variant = 'cream',
  size = 'nav',
  shape = 'rounded',
  speaking = false,
  dimmed = false,
  wobble = false,
  checked = false,
  customBg,
  customBorder,
  className = '',
  style,
  disabled,
  children,
  ...rest
}: ChunkyButtonProps) {
  const customStyle: CSSProperties = {
    ...(customBg ? { '--btn-bg': customBg } : {}),
    ...(customBorder ? { '--btn-border': customBorder, '--btn-shadow': customBorder } : {}),
    ...style,
  } as CSSProperties;

  const classes = [
    'chunky-btn',
    `chunky-btn--${variant}`,
    `chunky-btn--${size}`,
    shape === 'circle' ? 'chunky-btn--circle' : '',
    speaking ? 'chunky-btn--speaking anim-speaking' : '',
    dimmed ? 'chunky-btn--dimmed' : '',
    wobble ? 'anim-wobble' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      type="button"
      className={classes}
      style={customStyle}
      disabled={disabled || dimmed}
      aria-disabled={disabled || dimmed ? 'true' : undefined}
      {...rest}
    >
      {children}
      {checked ? (
        <span className="chunky-btn__badge" aria-hidden="true">
          <img src={getIconUrl('checkmark')} alt="" />
        </span>
      ) : null}
    </button>
  );
}

export function ListenedLabelHint({ listened }: { listened: boolean }) {
  if (!listened) return null;
  return <span className="sr-only"> ({ARIA_LABELS.factListened})</span>;
}
