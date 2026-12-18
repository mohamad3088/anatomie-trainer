// Eén set lijniconen voor de hele site (in plaats van emoji): overal dezelfde stijl en dikte.
import {
  Activity, Archive, ArrowRight, Bean, BicepsFlexed, Bone, BookOpen, Brain, Calculator, CalendarDays, ChartColumn, ChartLine, ChartPie,
  ChartSpline, Check, ChevronRight, ChevronsUpDown, CirclePlay, ClipboardCheck, Dna, Ellipsis, Eraser, Eye, Flag, FlaskConical, GitFork, Globe,
  GraduationCap, Grid3x3, HeartPulse, Highlighter, History, Hospital, House, Info, Layers, Lightbulb, ListTree, Lock, Map as Kaart, MessageSquareText, Microscope, Moon, Network,
  Newspaper, Pencil, PenLine, Ribbon, Route, Scale, ScanSearch, Search, Settings, Shuffle, SlidersHorizontal, Soup, Star, Stethoscope, Sun, Table2, Target,
  TestTubes, Timer, TriangleAlert, Wind, Workflow, X, ChevronUp, ChevronDown, GripVertical, Pill, Toothbrush, Smile, Users,
  Skull, Crosshair, ListOrdered, Puzzle, Image, Spline, Waypoints, Shapes, Split, ArrowLeftRight, Repeat, Sparkles, Sigma, Leaf, Atom, FileText, Magnet,
  createLucideIcon,
} from "lucide-react";

// lucide heeft (nog) geen tand: eigen icoon in dezelfde stijl (24×24, lijn), voor Morfologie der tanden
const Tand = createLucideIcon("tand", [
  ["path", { d: "M7.5 3C5 3 3.5 4.8 3.5 7.2c0 1.9.8 3.2 1.5 4.6.6 1.2.9 2.7 1.1 4.3l.6 4.4c.1.8.7 1.5 1.5 1.5.8 0 1.3-.6 1.5-1.4l.9-3.8c.2-.8.6-1.3 1.4-1.3s1.2.5 1.4 1.3l.9 3.8c.2.8.7 1.4 1.5 1.4.8 0 1.4-.7 1.5-1.5l.6-4.4c.2-1.6.5-3.1 1.1-4.3.7-1.4 1.5-2.7 1.5-4.6C20.5 4.8 19 3 16.5 3c-1.8 0-2.8 1-4.5 1S9.3 3 7.5 3z", key: "tand" }],
]);

const ICONEN = {
  Activity, Archive, ArrowRight, Bean, BicepsFlexed, Bone, BookOpen, Brain, Calculator, CalendarDays, ChartColumn, ChartLine, ChartPie,
  ChartSpline, Check, ChevronRight, ChevronsUpDown, CirclePlay, ClipboardCheck, Dna, Ellipsis, Eraser, Eye, Flag, FlaskConical, GitFork, Globe,
  GraduationCap, Grid3x3, HeartPulse, Highlighter, History, Hospital, House, Info, Layers, Lightbulb, ListTree, Lock, Kaart, MessageSquareText, Microscope, Moon, Network,
  Newspaper, Pencil, PenLine, Ribbon, Route, Scale, ScanSearch, Search, Settings, Shuffle, SlidersHorizontal, Soup, Star, Stethoscope, Sun, Table2, Target,
  TestTubes, Timer, TriangleAlert, Wind, Workflow, X, ChevronUp, ChevronDown, GripVertical, Pill, Toothbrush, Smile, Users,
  Skull, Crosshair, ListOrdered, Puzzle, Image, Spline, Waypoints, Shapes, Split, ArrowLeftRight, Repeat, Sparkles, Sigma, Leaf, Atom, FileText, Magnet,
  Tand,
} as const;

export type IcoonNaam = keyof typeof ICONEN;

export default function Icoon({ naam, size = 18, className }: { naam: IcoonNaam; size?: number; className?: string }) {
  const Teken = ICONEN[naam];
  return <Teken size={size} strokeWidth={1.75} className={`shrink-0 ${className ?? ""}`} aria-hidden />;
}
