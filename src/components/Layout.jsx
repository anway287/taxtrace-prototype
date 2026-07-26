import TopBar from './TopBar';
import Sidebar from './Sidebar';

export default function Layout({ children, breadcrumbs }) {
  return (
    <div className="app-shell">
      <TopBar breadcrumbs={breadcrumbs} />
      <Sidebar />
      <main className="main-content">
        {children}
      </main>
    </div>
  );
}
