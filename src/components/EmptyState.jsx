import { Inbox } from "lucide-react";
export default function EmptyState({
  title = "Nothing to show yet",
  description,
  action,
}) {
  return (
    <div className="empty-state">
      <Inbox size={30} />
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {action}
    </div>
  );
}
