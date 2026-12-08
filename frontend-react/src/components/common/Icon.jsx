import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  ArrowUpRightSquare,
  Backpack,
  ShoppingBag,
  Check,
  ChevronDown,
  CloudUpload,
  Eye,
  EyeOff,
  FileImage,
  Grid3x3,
  House,
  Info,
  List,
  Lock,
  LockKeyhole,
  Mail,
  MoonStar,
  Move,
  Palette,
  Pen,
  Phone,
  PanelLeft,
  Plus,
  Ruler,
  Repeat2,
  Search,
  MessageCircleMore,
  ShieldCheck,
  Sparkles,
  Trash2,
  User,
  UserCircle2,
  UserPlus,
  UserRound,
  Camera,
  BriefcaseBusiness,
  CircleAlert,
  LogIn,
  LogOut,
  MapPin,
  Inbox,
  ImageOff,
  MoreVertical,
  X,
  Loader,
} from 'lucide-react';

/**
 * Maps the legacy Bootstrap-icon class names that the existing CSS relies on
 * (e.g. `.nav-item i { font-size: 25px }`, `.field-icon`) to Lucide icons.
 * Keeping the `bi-*` class name means style/*.css needs no changes.
 */
const ICON_MAP = {
  'bi-list': List,
  'bi-house': House,
  'bi-house-fill': House,
  'bi-search': Search,
  'bi-suitcase2': BriefcaseBusiness,
  'bi-stars': Sparkles,
  'bi-gear': UserCircle2,
  'bi-person': UserRound,
  'bi-person-fill': User,
  'bi-person-circle': UserCircle2,
  'bi-person-plus': UserPlus,
  'bi-chevron-down': ChevronDown,
  'bi-box-arrow-right': LogOut,
  'bi-box-arrow-in-right': LogIn,
  'bi-arrow-right': ArrowRight,
  'bi-arrow-left': ArrowLeft,
  'bi-arrow-up': ArrowUp,
  'bi-arrow-up-right': ArrowUpRight,
  'bi-box-arrow-up-right': ArrowUpRightSquare,
  'bi-arrow-repeat': Repeat2,
  'bi-plus-lg': Plus,
  'bi-plus': Plus,
  'bi-envelope': Mail,
  'bi-lock': Lock,
  'bi-lock-fill': LockKeyhole,
  'bi-telephone': Phone,
  'bi-eye': Eye,
  'bi-eye-slash': EyeOff,
  'bi-exclamation-circle': CircleAlert,
  'bi-exclamation-circle-fill': CircleAlert,
  'bi-check-lg': Check,
  'bi-check-circle-fill': Check,
  'bi-cloud-arrow-up': CloudUpload,
  'bi-image': ImageOff,
  'bi-bag': ShoppingBag,
  'bi-handbag': ShoppingBag,
  'bi-backpack': Backpack,
  'bi-grid-3x3-gap': Grid3x3,
  'bi-palette': Palette,
  'bi-rulers': Ruler,
  'bi-geo-alt': MapPin,
  'bi-camera': Camera,
  'bi-arrows-move': Move,
  'bi-trash': Trash2,
  'bi-trash3': Trash2,
  'bi-x-lg': X,
  'bi-info-circle': Info,
  'bi-shield-check': ShieldCheck,
  'bi-chat-left-text': MessageCircleMore,
  'bi-chat-square-text': MessageCircleMore,
  'bi-three-dots-vertical': MoreVertical,
  'bi-layout-sidebar': PanelLeft,
  'bi-arrow-up-circle': ArrowUp,
  'bi-inbox': Inbox,
  'bi-moon-stars': MoonStar,
  'bi-pencil': Pen,
  'bi-spinner': Loader,
  'bi-arrow-clockwise': Repeat2,
};

function resolveIcon(className) {
  if (typeof className !== 'string') return null;
  const token = className
    .split(/\s+/)
    .find((name) => name.startsWith('bi-') && ICON_MAP[name]);
  return token ? ICON_MAP[token] : null;
}

/**
 * Renders a Lucide icon using a legacy `className` such as "bi bi-stars".
 */
export function Icon({ className, size = '1em', strokeWidth = 1.9, ...rest }) {
  const Component = resolveIcon(className);
  if (!Component) return null;
  return <Component className={className} size={size} strokeWidth={strokeWidth} aria-hidden="true" {...rest} />;
}

export default Icon;
