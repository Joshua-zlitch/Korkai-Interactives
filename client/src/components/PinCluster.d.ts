import type { ReactElement, ReactNode } from 'react';

export interface ClusterPin {
  id: string;
  title: string;
  detail?: string;
  color?: string;
  icon?: ReactNode;
  href?: string;
}

export interface PinClusterProps {
  pins?: ClusterPin[];
  children?: ReactNode;
  value?: string;
  defaultValue?: string;
  onChange?: (id: string) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  radius?: number;
  pinSize?: number;
  rotation?: number;
  stagger?: number;
  bounce?: number;
  surfaceColor?: string;
  inkColor?: string;
  showLines?: boolean;
  showDetails?: boolean;
  disabled?: boolean;
  ariaLabel?: string;
  className?: string;
}

export default function PinCluster(props: PinClusterProps): ReactElement;
