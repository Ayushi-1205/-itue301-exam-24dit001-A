import { useAuth } from '../context/AuthContext';

// Lazy-loaded Agent Panel page restricted to users with the 'agent' role
function AgentPanel() {
  const { customer, role } = useAuth();

  return (
    <section className="page-container">
      <div className="page-header">
        <h1>Agent Panel</h1>
        <p className="subtitle">
          Signed in as <strong>{customer?.name}</strong> (Role: {role})
        </p>
      </div>

      {/* Required Task 1 placeholder for agent status updates */}
      <div className="card placeholder-box">
        <h2>Agent Status Updates Placeholder</h2>
        <p>
          Courier agent tools for updating parcel delivery statuses (booked, in-transit, out-for-delivery, delivered) will appear here in later tasks.
        </p>
      </div>
    </section>
  );
}

export default AgentPanel;
