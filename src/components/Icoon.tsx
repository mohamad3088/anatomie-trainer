// Eén set lijniconen voor de hele site (in plaats van emoji): overal dezelfde stijl en dikte.
import {
  Activity, Archive, ArrowRight, Bean, BicepsFlexed, Bone, BookOpen, Brain, Calculator, CalendarDays, ChartColumn, ChartLine, ChartPie,
  ChartSpline, Check, ChevronRight, ChevronsUpDown, CirclePlay, ClipboardCheck, Dna, Ellipsis, Eye, Flag, FlaskConical, GitFork, Globe,
  GraduationCap, Grid3x3, HeartPulse, Highlighter, History, Hospital, House, Info, Layers, Lightbulb, ListTree, Lock, Map as Kaart, MessageSquareText, Microscope, Moon, Network,
  Newspaper, Pencil, PenLine, Ribbon, Route, Scale, ScanSearch, Search, Settings, Shuffle, SlidersHorizontal, Soup, Star, Stethoscope, Sun, Table2, Target,
  TestTubes, Timer, TriangleAlert, Wind, Workflow, X, ChevronUp, ChevronDown, GripVertical, Pill,
  Skull, Crosshair, ListOrdered, Puzzle, Image, Spline, Waypoints, Shapes, Split, ArrowLeftRight, Repeat, Sparkles, Sigma, Atom, FileText,
} from "lucide-react";

const ICONEN = {
  Activity, Archive, ArrowRight, Bean, BicepsFlexed, Bone, BookOpen, Brain, Calculator, CalendarDays, ChartColumn, ChartLine, ChartPie,
  ChartSpline, Check, ChevronRight, ChevronsUpDown, CirclePlay, ClipboardCheck, Dna, Ellipsis, Eye, Flag, FlaskConical, GitFork, Globe,
  GraduationCap, Grid3x3, HeartPulse, Highlighter, History, Hospital, House, Info, Layers, Lightbulb, ListTree, Lock, Kaart, MessageSquareText, Microscope, Moon, Network,
  Newspaper, Pencil, PenLine, Ribbon, Route, Scale, ScanSearch, Search, Settings, Shuffle, SlidersHorizontal, Soup, Star, Stethoscope, Sun, Table2, Target,
  TestTubes, Timer, TriangleAlert, Wind, Workflow, X, ChevronUp, ChevronDown, GripVertical, Pill,
  Skull, Crosshair, ListOrdered, Puzzle, Image, Spline, Waypoints, Shapes, Split, ArrowLeftRight, Repeat, Sparkles, Sigma, Atom, FileText,
} as const;

export type IcoonNaam = keyof typeof ICONEN;

export default function Icoon({ naam, size = 18, className }: { naam: IcoonNaam; size?: number; className?: string }) {
  const Teken = ICONEN[naam];
  return <Teken size={size} strokeWidth={1.75} className={`shrink-0 ${className ?? ""}`} aria-hidden />;
}
