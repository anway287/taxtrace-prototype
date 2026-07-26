import Layout from '../components/Layout';

export default function PlaceholderPage({ title, icon = '🚧' }) {
  return (
    <Layout>
      <div className="page">
        <div className="empty-state" style={{ paddingTop: 80 }}>
          <div className="empty-icon">{icon}</div>
          <div className="empty-title">{title}</div>
          <div className="empty-desc">This section is in scope but not built out in the prototype.</div>
        </div>
      </div>
    </Layout>
  );
}
