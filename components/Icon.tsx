const paths = {
  user: "M4 21v-2a8 8 0 0 1 16 0v2M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0",
  logout: "M10 3H4v18h6M9 12h12m-5-5 5 5-5 5",
  grid: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  calendar: "M4 5h16v16H4zM8 3v4m8-4v4M4 10h16",
  lock: "M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3",
  info: "M12 11v6m0-10h.01M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0",
  download: "M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5",
  chevron: "m9 5 7 7-7 7",

  alert: "m12 3 10 18H2L12 3ZM12 9v5M12 17h.01",
  search: "M21 21l-5-5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0",
  food: "M4 3v7a3 3 0 0 0 6 0V3M7 3v18M18 3c-3 2-4 6-4 9h4M18 3v18",
  car: "m5 5-2 7v7h3v-3h12v3h3v-7l-2-7H5ZM3 12h18M7 13v1m10-1v1",
  bag: "M5 7h14l2 14H3L5 7ZM8 7V5a4 4 0 0 1 8 0v2",
  play: "M4 4h16v16H4ZM10 8l6 4-6 4V8",
  bill: "M6 3h12v18l-3-2-3 2-3-2-3 2V3ZM9 7h6M9 11h6M9 15h3",
  heart: "M20 5a5 5 0 0 0-8 1 5 5 0 0 0-8-1c-4 5 3 11 8 15 5-4 12-10 8-15Z",
  box: "m3 7 9-4 9 4v10l-9 4-9-4V7ZM3 7l9 4 9-4M12 11v10",
  pulse: "M3 12h4l3-8 4 16 3-8h4",
  arrow: "M5 12h14M13 6l6 6-6 6",
  chart: "M4 19h16M7 15V9m5 6V5m5 10v-7",
  plus: "M12 5v14M5 12h14",
  spark: "m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5Z",
  check: "m5 12 4 4L19 6",
  trash: "M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7",
  refresh:
    "M20 7v5h-5M4 17v-5h5M6 7a7 7 0 0 1 12-2l2 3M4 16l2 3a7 7 0 0 0 12-2",
  wallet: "M20 8V5H4v14h16V8H4M16 11h5v5h-5z",
  menu: "M4 6h16M4 12h16M4 18h16",
  close: "m6 6 12 12M6 18 18 6",
  mail: "M3 5h18v14H3zM3 5l9 8 9-8",
};
export type IconName = keyof typeof paths;
export default function Icon({
  name,
  size = 20,
}: {
  name: IconName;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}
