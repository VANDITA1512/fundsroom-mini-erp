interface Props {
  user: any;
}

const stats = [
  { label: 'Revenue', value: '₹ 2.4L', trend: '+12.4%' },
  { label: 'Orders', value: '184', trend: '+8.1%' },
  { label: 'Customers', value: '96', trend: '+5.7%' },
  { label: 'Low Stock', value: '12', trend: '-2.3%' },
];

const recentActivity = [
  { title: 'New customer added', detail: 'Vanesh was added to the CRM', time: '2 hours ago' },
  { title: 'Challan approved', detail: 'Invoice CH-2041 approved by accounts', time: '5 hours ago' },
  { title: 'Inventory updated', detail: 'Steel pipe stock was added to warehouse', time: 'Today' },
];

const quickActions = ['Create challan', 'Add customer', 'Update stock', 'View reports'];

export default function DashboardPage({ user }: Props) {
  return (
    <div className="dashboard-shell">
      <div className="dashboard-topbar">
        <div>
          <p className="eyebrow">Overview</p>
          <h2>Welcome, {user.name}</h2>
        </div>
        <div className="role-pill">Role: {user.role}</div>
      </div>

      <div className="stat-grid">
        {stats.map((stat) => (
          <div className="stat-card" key={stat.label}>
            <div className="stat-label">{stat.label}</div>
            <div className="stat-value">{stat.value}</div>
            <div className="stat-trend">{stat.trend}</div>
          </div>
        ))}
      </div>

      <div className="panel-grid">
        <div className="panel big-panel">
          <div className="panel-header">
            <h3>Performance Summary</h3>
            <span>Last 30 days</span>
          </div>
          <div className="summary-box">
            <p>This prototype includes auth, customer management, product inventory, and challan workflows.</p>
          </div>
          <div className="mini-bars" aria-label="business summary chart">
            <span style={{ height: '42%' }} />
            <span style={{ height: '58%' }} />
            <span style={{ height: '75%' }} />
            <span style={{ height: '65%' }} />
            <span style={{ height: '88%' }} />
            <span style={{ height: '94%' }} />
            <span style={{ height: '80%' }} />
          </div>
        </div>

        <div className="panel">
          <div className="panel-header">
            <h3>Quick Actions</h3>
          </div>
          <div className="action-list">
            {quickActions.map((item) => (
              <button key={item} className="action-item" type="button">{item}</button>
            ))}
          </div>
        </div>
      </div>

      <div className="panel full-panel">
        <div className="panel-header">
          <h3>Recent Activity</h3>
          <span>Today</span>
        </div>
        <div className="activity-list">
          {recentActivity.map((item) => (
            <div key={item.title} className="activity-row">
              <div className="activity-dot" />
              <div>
                <strong>{item.title}</strong>
                <p>{item.detail}</p>
              </div>
              <span>{item.time}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
