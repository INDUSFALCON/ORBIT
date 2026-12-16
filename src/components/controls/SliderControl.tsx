import React from 'react';

interface SliderControlProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  defaultValue?: number;
  onChange: (value: number) => void;
}

export const SliderControl: React.FC<SliderControlProps> = ({
  label,
  value,
  min,
  max,
  step = 0.01,
  unit = '',
  defaultValue,
  onChange,
}) => {
  const formatted = Number.isInteger(step) ? value.toFixed(0) : value.toFixed(2);

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between text-[11px]">
        <span
          className="text-orbit-muted"
          onDoubleClick={() => {
            if (defaultValue !== undefined) onChange(defaultValue);
          }}
          title={defaultValue !== undefined ? 'Double-click to reset' : undefined}
        >
          {label}
        </span>
        <span className="font-mono text-orbit-text">
          {formatted}
          {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-orbit-elevated accent-orbit-accent"
      />
    </div>
  );
};
