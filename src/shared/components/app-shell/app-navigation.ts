import type { IconType } from "react-icons";
import {
  HiOutlineArrowPathRoundedSquare,
  HiOutlineCalendarDays,
  HiOutlineChatBubbleLeftRight,
  HiOutlineCircleStack,
  HiOutlineCog6Tooth,
  HiOutlinePuzzlePiece,
  HiOutlineSparkles,
} from "react-icons/hi2";

export type AppNavigationItem = {
  href: string;
  label: string;
  icon: IconType;
};

export const appNavigation: AppNavigationItem[] = [
  { href: "/chat", label: "Chat", icon: HiOutlineChatBubbleLeftRight },
  { href: "/calendar", label: "Calendar", icon: HiOutlineCalendarDays },
  { href: "/memory", label: "Memory", icon: HiOutlineCircleStack },
  { href: "/habits", label: "Habits", icon: HiOutlineArrowPathRoundedSquare },
  { href: "/automations", label: "Automations", icon: HiOutlineSparkles },
  { href: "/integrations", label: "Integrations", icon: HiOutlinePuzzlePiece },
  { href: "/settings", label: "Settings", icon: HiOutlineCog6Tooth },
];
