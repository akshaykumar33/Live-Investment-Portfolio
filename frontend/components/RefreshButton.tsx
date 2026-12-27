interface RefreshButtonProps {
  onClick: () => void;
  loading: boolean;
}

export default function RefreshButton({ onClick, loading }: RefreshButtonProps) {
  return (
    <button type="button" className="button" onClick={onClick} disabled={loading} aria-busy={loading}>
      {loading ? "Refreshing" : "Refresh prices"}
    </button>
  );
}
