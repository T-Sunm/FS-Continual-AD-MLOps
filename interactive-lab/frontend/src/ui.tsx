import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Layers, PanelLeftOpen, X } from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";

export function Action({
  label,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button type="button" title={label} aria-label={label} {...props}>
      {children}
    </button>
  );
}

export function PanelDrawer({
  children,
  label,
}: {
  children: ReactNode;
  label?: string;
}) {
  return (
    <Dialog.Root>
      <Dialog.Trigger className="drawer" aria-label={label || "Mở nhiệm vụ"}>
        <PanelLeftOpen />
        {label}
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="veil" />
        <Dialog.Content className="sheet" aria-describedby={undefined}>
          <Dialog.Title className="sr-only">Nhiệm vụ</Dialog.Title>
          <Dialog.Close className="close" aria-label="Đóng">
            <X />
          </Dialog.Close>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function Header({
  tool,
  quiz,
  total,
  lab,
  onChange,
  drawer,
  help,
  intro,
}: {
  tool: string;
  quiz: number;
  total: number;
  lab: boolean;
  onChange: (lab: boolean) => void;
  drawer: ReactNode;
  help?: ReactNode;
  intro?: boolean;
}) {
  return (
    <header>
      <div className="brand">
        {drawer}
        <Layers size={28} />
        <strong>MLOps Lab</strong>
        <span>{tool}</span>
      </div>
      <nav hidden={intro} aria-label="Khu vực">
        {["Phòng lab", "Workspace"].map((name, i) => (
          <button
            key={name}
            aria-pressed={lab === (i === 0)}
            onClick={() => onChange(i === 0)}
          >
            {name}
          </button>
        ))}
      </nav>
      <div className="progress">
        {help}
        Quiz {quiz}/{total}
        <div aria-hidden>
          {Array.from({ length: total }, (_, i) => (
            <i key={i} className={i < quiz ? "done" : ""} />
          ))}
        </div>
      </div>
    </header>
  );
}

export function Avatar() {
  return (
    <svg width="52" height="52" viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="32" r="32" fill="var(--lab-green-100)" />
      <path
        d="M10 55Q32 30 54 55Q32 73 10 55"
        fill="var(--lab-material-forest)"
      />
      <rect x="26" y="39" width="12" height="13" rx="6" fill="#dc9b74" />
      <rect x="12" y="27" width="40" height="10" rx="5" fill="#efa578" />
      <rect x="16" y="11" width="32" height="35" rx="15" fill="#ffcca3" />
      <path d="M16 32Q4 7 28 7Q55 2 48 32L44 19Q23 23 21 17Z" fill="#372b27" />
      <g stroke="#302822" strokeWidth="2" fill="none">
        <rect x="17" y="25" width="13" height="10" rx="4" />
        <rect x="34" y="25" width="13" height="10" rx="4" />
        <path d="M30 28H34M28 39Q32 42 36 39" />
      </g>
      <circle cx="24" cy="30" r="1.5" />
      <circle cx="40" cy="30" r="1.5" />
    </svg>
  );
}
