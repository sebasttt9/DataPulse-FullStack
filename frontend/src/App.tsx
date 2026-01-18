import { Route, Routes } from 'react-router-dom';
import Home from './pages/Home';
import Datasets from './pages/Datasets';
import Dashboards from './pages/Dashboards';
import Docs from './pages/Docs';
import Login from './pages/Login';
import PrivateRoute from './routes/PrivateRoute';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/"
        element={(
          <PrivateRoute>
            <Home />
          </PrivateRoute>
        )}
      />
      <Route
        path="/datasets"
        element={(
          <PrivateRoute>
            <Datasets />
          </PrivateRoute>
        )}
      />
      <Route
        path="/dashboards"
        element={(
          <PrivateRoute>
            <Dashboards />
          </PrivateRoute>
        )}
      />
      <Route
        path="/docs"
        element={(
          <PrivateRoute>
            <Docs />
          </PrivateRoute>
        )}
      />
    </Routes>
  );
}
