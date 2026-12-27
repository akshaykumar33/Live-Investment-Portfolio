import { useEffect, useState } from "react";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
}

export default function SearchBar({ value, onChange }: SearchBarProps) {
  const [text, setText] = useState(value);

  useEffect(() => {
    const wait = setTimeout(() => onChange(text), 400);
    return () => clearTimeout(wait);
  }, [text, onChange]);

  return (
    <label className="field search">
      Company or symbol
      <input type="search" value={text} onChange={(event) => setText(event.target.value)} spellCheck={false} autoComplete="off" />
    </label>
  );
}
