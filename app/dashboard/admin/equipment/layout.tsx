// app/dashboard/admin/equipment/layout.tsx
// Simple pass-through layout. It fixes "default export is not a React Component".

const EquipmentLayout = ({ children }: { children: React.ReactNode }) => {
  // Parent dashboard layout already gives sidebar + footer, so just show the page
  return <>{children}</>;
};

export default EquipmentLayout; // must be a default export of a component