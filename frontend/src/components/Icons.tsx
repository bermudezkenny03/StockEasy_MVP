import { IconType } from 'react-icons';
import {
  FiActivity,
  FiAlertTriangle,
  FiArrowDown,
  FiArrowUp,
  FiBarChart2,
  FiBox,
  FiChevronLeft,
  FiChevronRight,
  FiChevronsLeft,
  FiChevronsRight,
  FiDollarSign,
  FiDownload,
  FiEdit2,
  FiEye,
  FiEyeOff,
  FiFileText,
  FiHome,
  FiLock,
  FiLogOut,
  FiMenu,
  FiPlus,
  FiPrinter,
  FiRefreshCw,
  FiSave,
  FiShield,
  FiShoppingCart,
  FiMoon,
  FiSun,
  FiTrash2,
  FiTrendingUp,
  FiUser,
  FiX,
} from 'react-icons/fi';

export const Icons = {
  Activity: FiActivity,
  AlertTriangle: FiAlertTriangle,
  ArrowDown: FiArrowDown,
  ArrowUp: FiArrowUp,
  Box: FiBox,
  Cart: FiShoppingCart,
  Chart: FiBarChart2,
  ChevronLeft: FiChevronLeft,
  ChevronRight: FiChevronRight,
  ChevronsLeft: FiChevronsLeft,
  ChevronsRight: FiChevronsRight,
  Close: FiX,
  Delete: FiTrash2,
  Dollar: FiDollarSign,
  Download: FiDownload,
  Edit: FiEdit2,
  Eye: FiEye,
  EyeOff: FiEyeOff,
  FileText: FiFileText,
  Home: FiHome,
  Lock: FiLock,
  LogOut: FiLogOut,
  Menu: FiMenu,
  Moon: FiMoon,
  Add: FiPlus,
  Print: FiPrinter,
  Refresh: FiRefreshCw,
  Save: FiSave,
  Shield: FiShield,
  Sun: FiSun,
  TrendingUp: FiTrendingUp,
  User: FiUser,
} satisfies Record<string, IconType>;

export type IconName = keyof typeof Icons;

type IconProps = {
  name: IconName;
  size?: number;
  className?: string;
  title?: string;
};

export function Icon({ name, size = 20, className = '', title }: IconProps) {
  const IconComponent = Icons[name];

  return (
    <IconComponent
      aria-hidden={title ? undefined : true}
      aria-label={title}
      size={size}
      className={className}
    />
  );
}
