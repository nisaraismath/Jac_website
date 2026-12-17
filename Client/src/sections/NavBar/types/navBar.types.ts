export interface NavLink {
  label: string;
  href: string;
}

export interface NavBarProps {
  onNavigate: (selector: string) => void;
}
