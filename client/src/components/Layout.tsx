import { Outlet } from 'react-router-dom'
import RoleBasedNavigation from './RoleBasedNavigation.tsx'


export default function Layout() {
  return (
    <>
      <RoleBasedNavigation />
      {/* Add top padding to account for fixed navbar */}
      <div className="pt-16">
        <Outlet />
      </div>
    </>
  )
}
