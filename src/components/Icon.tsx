export type IconName =
  | 'house'
  | 'journal-text'
  | 'cloud-arrow-up'
  | 'calendar-plus'
  | 'calendar-week'
  | 'people'
  | 'clipboard-check'
  | 'door-open'
  | 'calendar-range'
  | 'person-badge'
  | 'bell'
  | 'search'
  | 'exclamation-triangle'
  | 'file-earmark-pdf'
  | 'shield-check'
  | 'check-circle'
  | 'x-circle'
  | 'hourglass-split'
  | 'check-lg'
  | 'arrow-right'
  | 'box-arrow-right'
  | 'download'
  | 'info-circle'
  | 'clock'
  | 'plus-lg'
  | 'list-ul'
  | 'calendar3'
  | 'chevron-left'
  | 'chevron-right'
  | 'camera-video'
  | 'envelope-exclamation';

interface IconProps {
  name: IconName;
  className?: string;
  label?: string;
}

export default function Icon({ name, className = '', label }: IconProps) {
  return (
    <i
      className={`bi bi-${name} ${className}`}
      aria-hidden={label ? undefined : true}
      aria-label={label}
      role={label ? 'img' : undefined}
    />
  );
}
