import Icon, { type IconName } from "./Icon";
export default function DashboardSectionHeading({
  title,
  description,
  icon,
  action,
}: {
  title: string;
  description: string;
  icon: IconName;
  action?: React.ReactNode;
}) {
  return (
    <div className="dashboard-section-heading">
      <div className="flex min-w-0 items-center gap-3">
        <span className="dashboard-section-icon">
          <Icon name={icon} size={21} />
        </span>
        <div>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
      </div>
      {action}
    </div>
  );
}
