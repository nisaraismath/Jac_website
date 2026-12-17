export interface Service {
  title: string;
  description: string;
  image: string;
}

export interface ServicesProps {
  onChooseService: (service: string) => void;
  onNotify: (message: string) => void;
}
