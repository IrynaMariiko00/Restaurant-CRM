type SwitchProps = {
  checked: boolean;
  label: string;
  tooltip?: string;
  onChange: (checked: boolean) => void;
};

export function Switch({ checked, label, tooltip, onChange }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      data-tooltip={tooltip ?? label}
      className="switch"
      onClick={() => onChange(!checked)}
    >
      <span className="switch__knob" aria-hidden />
    </button>
  );
}
