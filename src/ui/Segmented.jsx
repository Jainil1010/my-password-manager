export default function Segmented({ label, value, options, onChange }) {
    return (
        <div
            role="radiogroup"
            className="flex rounded-lg bg-raised p-0.5">
            {options.map(([optionValue, text]) => (
                <button
                    key={optionValue}
                    type="button"
                    role="radio"
                    onClick={() => onChange(optionValue)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                        value === optionValue
                            ? "bg-brand text-white"
                            : "text-muted hover:text-fg"
                    }`}>
                    {text}
                </button>
            ))}
        </div>
    );
}
