//* Netlify Identity & Airtable user linkage
import { createContext, useState, useEffect, useContext } from 'react';
import PropTypes from 'prop-types';
import { getOrCreateUser } from '../services/service';
import netlifyIdentity from 'netlify-identity-widget';
import { toast } from 'react-toastify';

const AuthContext = createContext(null);

//& module-lvl alias: stable ref, so init effect below has no missing dep
const identityWidget = netlifyIdentity;

export function AuthProvider({ children }) {
  const [netlifyUser, setNetlifyUser] = useState(null);
  const [userRecordId, setUserRecordId] = useState(null);
  const [isReady, setIsReady] = useState(false);
  const [identityReady, setIdentityReady] = useState(false); //~ widget init state

  useEffect(() => {
    //~ link id user to its airtable record; failed lookup used to be unhandled promise rejection
    const linkUserRecord = async ({ id: netlifyId, email }) => {
      try {
        const recordId = await getOrCreateUser(netlifyId, email);
        setUserRecordId(recordId);
      } catch (error) {
        console.error('link user record failed:', error);
        toast.error('Signed in, but your saved data could not be loaded. Please refresh.');
      }
    };
    //~ only init once & set global fr compatibility
    window.netlifyIdentity = identityWidget;
    identityWidget.on('init', async user => {
      setIdentityReady(true);
      setIsReady(true);
      if (user) {
        setNetlifyUser(user);
        await linkUserRecord(user);
      }
    });
    identityWidget.on('login', async user => {
      setNetlifyUser(user);
      await linkUserRecord(user);
      identityWidget.close();
    });
    identityWidget.on('logout', () => {
      setNetlifyUser(null);
      setUserRecordId(null);
    });
    identityWidget.init({ APIUrl: import.meta.env.VITE_NETLIFY_IDENTITY_URL });
    return () => {
      identityWidget.off('login');
      identityWidget.off('logout');
      identityWidget.off('init');
    };
  }, []);

  //~ only open modal if widget is ready
  const login = () => {
    if (!identityReady) {
      //~ window.toast never existed, so this always fell through to blocking alert(): use app's toast instead
      toast.error('Auth widget still loading, please wait.');
      return;
    }
    identityWidget.open();
  };
  const logout = () => identityWidget.logout();

  return (
    <AuthContext.Provider value={{ netlifyUser, userRecordId, isReady, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

AuthProvider.propTypes = {
  //~ prop validation fr children
  children: PropTypes.node.isRequired,
};

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}

export default AuthContext;
