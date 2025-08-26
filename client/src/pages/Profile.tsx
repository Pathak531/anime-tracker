export default function Profile() {
  return (
    <div className="space-y-6">
      <div className="card">
        <div className="card-header">
          <h1 className="card-title">My Profile</h1>
          <p className="card-description">
            Manage your account settings and preferences
          </p>
        </div>
        <div className="card-content">
          <div className="text-center py-12">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center">
              <span className="text-2xl">👤</span>
            </div>
            <h3 className="text-lg font-medium text-foreground mb-2">
              Profile Management Coming Soon
            </h3>
            <p className="text-muted-foreground">
              This page will allow you to edit your profile, change preferences, and view your statistics
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
