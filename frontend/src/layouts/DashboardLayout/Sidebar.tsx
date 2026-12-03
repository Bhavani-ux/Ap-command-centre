import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/auth/useAuth';
import { getAccessibleTabs, getUserRoleConfig } from '../../config/roleConfig';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const location = useLocation();
  const { user } = useAuth();

  // Get user's role configuration and accessible tabs
  const userRoleConfig = getUserRoleConfig(user?.roles || []);
  const accessibleTabs = getAccessibleTabs(user?.roles || []);

  const isActive = (path: string) => {
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  if (!userRoleConfig || accessibleTabs.length === 0) {
    return (
      <>
        {/* Mobile overlay */}
        {isOpen && (
          <div
            className="fixed inset-0 bg-gray-600 bg-opacity-75 z-20 lg:hidden"
            onClick={onClose}
          ></div>
        )}
        <div className="fixed inset-y-0 left-0 z-30 w-64 bg-gray-50 shadow-lg">
          <div className="flex items-center justify-center h-full">
            <p className="text-gray-500">No accessible tabs</p>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-gray-600 bg-opacity-75 z-20 lg:hidden"
          onClick={onClose}
        ></div>
      )}

      {/* Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 z-30 bg-white border-r border-gray-200 shadow-sm transform transition-all duration-300 ease-in-out ${
          isOpen ? 'w-72 translate-x-0' : 'w-20 -translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Logo & Role Badge */}
          <div className="p-4 bg-indigo-700">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-sm">
                  <span className="text-indigo-700 font-bold text-lg">A</span>
                </div>
                {isOpen && <span className="text-white text-lg font-bold">Asianet AP</span>}
              </div>
            </div>
            {isOpen && (
              <div className="bg-white/10 rounded-lg p-2 mt-2">
                <p className="text-xs text-indigo-100 font-medium">{userRoleConfig.name}</p>
                {userRoleConfig.description && (
                  <p className="text-xs text-indigo-200 mt-0.5">{userRoleConfig.description}</p>
                )}
              </div>
            )}
          </div>

          {/* User info */}
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold">
                {userRoleConfig.icon || `${user?.firstName?.[0]}${user?.lastName?.[0]}`}
              </div>
              {isOpen && (
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900 truncate">
                    {user?.firstName} {user?.lastName}
                  </p>
                  <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                </div>
              )}
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
            {isOpen ? (
              // Expanded: Show list view
              <div className="flex flex-col gap-1">
                {accessibleTabs.map((tab) => (
                  <Link
                    key={tab.path}
                    to={tab.path}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors duration-150 ${
                      isActive(tab.path)
                        ? 'bg-indigo-50 text-indigo-700 border-l-4 border-indigo-600 font-semibold'
                        : 'text-gray-700 hover:bg-gray-50 border-l-4 border-transparent'
                    }`}
                  >
                    <span className="text-xl">{tab.icon}</span>
                    <span className="text-sm leading-tight">{tab.name}</span>
                  </Link>
                ))}
              </div>
            ) : (
              // Collapsed: Show icon-only view
              <div className="flex flex-col items-center space-y-2">
                {accessibleTabs.map((tab) => (
                  <Link
                    key={tab.path}
                    to={tab.path}
                    className={`w-12 h-12 flex items-center justify-center rounded-lg transition-colors duration-150 ${
                      isActive(tab.path)
                        ? 'bg-indigo-50 text-indigo-700'
                        : 'bg-white text-gray-700 hover:bg-gray-50'
                    }`}
                    title={tab.name}
                  >
                    <span className="text-xl">{tab.icon}</span>
                  </Link>
                ))}
              </div>
            )}
          </nav>

          {/* Footer - Logout */}
          <div className="p-3 border-t border-gray-200">
            <button
              onClick={() => {
                localStorage.clear();
                window.location.href = '/login';
              }}
              className="flex items-center justify-center w-full px-3 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 hover:text-rose-600 hover:border-rose-300 transition-colors"
            >
              <span className="text-xl">🚪</span>
              {isOpen && <span className="ml-2">Logout</span>}
            </button>
          </div>
        </div>
      </div>
    </>
  );
};
