import { Routes, Route, Link } from 'react-router-dom';
import HomeRoute from './routes/HomeRoute';
import StyleguideRoute from './routes/StyleguideRoute';

export default function App() {
  return (
    <div className="min-h-full">
      <Routes>
        <Route path="/" element={<HomeRoute />} />
        <Route path="/styleguide" element={<StyleguideRoute />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </div>
  );
}

function NotFound() {
  return (
    <main className="mx-auto max-w-3xl p-8 text-center">
      <h1 className="font-display text-6xl text-pow-red">YIKES!</h1>
      <p className="mt-4 font-body">That page doesn't exist.</p>
      <Link
        to="/"
        className="mt-6 inline-block panel px-4 py-2 font-display text-2xl tracking-wide hover:bg-pow-yellow"
      >
        BACK TO BASE
      </Link>
    </main>
  );
}
