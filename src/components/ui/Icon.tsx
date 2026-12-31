interface IconProps {
  name: string;
  size?: number;
  className?: string;
}

/** Ретроіконка з public/icons. Завжди декоративна: назву дає сусідній текст. */
export const Icon = ({ name, size = 16, className }: IconProps) => (
  <img src={`/icons/${name}.svg`} width={size} height={size} alt="" className={className} draggable={false} />
);
