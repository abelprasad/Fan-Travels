// Special layout for map page - no navigation or footer
export default function MapLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="h-screen w-screen overflow-hidden m-0 p-0">
      {children}
    </div>
  );
}
