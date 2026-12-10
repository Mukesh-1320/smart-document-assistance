import type { SVGProps } from "react";

type IconProps = Omit<SVGProps<SVGSVGElement>, "stroke"> & {
  weight?: "regular" | "bold" | "duotone";
};

function Icon({ weight = "regular", children, ...props }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 256 256"
      fill="none"
      stroke="currentColor"
      strokeWidth={weight === "bold" ? 24 : 16}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  );
}

export const FileText = (p: IconProps) => (
  <Icon {...p}>
    <path d="M200 224H56a8 8 0 0 1-8-8V40a8 8 0 0 1 8-8h96l56 56v128a8 8 0 0 1-8 8Z" />
    <path d="M152 32v56h56M96 136h64M96 168h64" />
  </Icon>
);

export const Brain = (p: IconProps) => (
  <Icon {...p}>
    <path d="M128 40v176" />
    <path d="M128 56a32 32 0 0 0-60-14 32 32 0 0 0-24 50 36 36 0 0 0 4 56 32 32 0 0 0 52 28" />
    <path d="M128 56a32 32 0 0 1 60-14 32 32 0 0 1 24 50 36 36 0 0 1-4 56 32 32 0 0 1-52 28" />
    <path d="M88 112c16 0 28-8 40-24M168 112c-16 0-28-8-40-24" />
  </Icon>
);

export const ChatCircleText = (p: IconProps) => (
  <Icon {...p}>
    <path d="M128 224a96 96 0 1 0-83.4-48.4L32 224l48.4-12.6A95.5 95.5 0 0 0 128 224Z" />
    <path d="M96 112h64M96 144h64" />
  </Icon>
);

export const ArrowRight = (p: IconProps) => (
  <Icon {...p}>
    <path d="M40 128h176M144 56l72 72-72 72" />
  </Icon>
);

export const CaretDown = (p: IconProps) => (
  <Icon {...p}>
    <path d="m208 96-80 80-80-80" />
  </Icon>
);

export const UploadSimple = (p: IconProps) => (
  <Icon {...p}>
    <path d="M216 152v56a8 8 0 0 1-8 8H48a8 8 0 0 1-8-8v-56" />
    <path d="M88 80l40-40 40 40M128 40v120" />
  </Icon>
);