// =============================================
// components/Dashboard/Dashboard.jsx
// =============================================

import { Card } from '../ui/UI';
import styles from './Dashboard.module.css';

const Dashboard = ({ profile, monthData, days }) => {
  return (
    <div className={styles.dashboard}>
      <Card>
        <h1>Welcome to Dashboard!</h1>
        <p>Profile: {profile?.name || 'Not set'}</p>
        <p>Days: {days}</p>
        <p>Month Data: {Object.keys(monthData).length} days recorded</p>
      </Card>
    </div>
  );
};

export default Dashboard;
