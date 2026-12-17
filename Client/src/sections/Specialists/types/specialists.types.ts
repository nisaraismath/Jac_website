export interface Specialist {
  name: string;
  role: string;
  image: string;
}

export interface SpecialistsProps {
  onBook: () => void;
}
