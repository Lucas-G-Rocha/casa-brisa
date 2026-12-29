import { useRef, useState } from 'react';
import { ArrowDown, ImageIcon, X } from 'lucide-react';
import { frameUrl, useTour } from './tour';

import PhotoTour from './PhotoTour';
import { scenes as photos, useNavigation } from './navigation';
const message = encodeURIComponent('Olá! Gostaria de agendar uma visita à Casa Brisa. Quais horários estão disponíveis?');

function FrameTour({ scene, frame, setFrame }) {
  const canvas = useRef(null);
  useTour(canvas, setFrame, photos[scene][0]);
  return (
    <canvas style={{objectPosition: photos[scene][2] + '% center'}} ref={canvas} width="1920" height="1080" role="img"
          aria-label={photos[scene][1]} />
  );
}

const mode = new URLSearchParams(location.search).get('modo') ?? import.meta.env.VITE_TOUR_MODE;
const Tour = mode === 'gsap' ? PhotoTour : FrameTour;

function Gallery({ dialog, selected, select }) {
  return (
    <dialog ref={dialog} aria-label="Galeria da Casa Brisa">
      <button className="close" aria-label="Fechar galeria" onClick={() => dialog.current.close()}><X /></button>
      <img className="photo" src={frameUrl(selected[0])} alt={selected[1]} />
      <div className="thumbnails">
        {photos.map(photo => (
          <button key={photo[0]} aria-pressed={selected === photo} onClick={() => select(photo)}>
            <img src={frameUrl(photo[0])} alt="" />
            {photo[1]}
          </button>
        ))}
      </div>
    </dialog>
  );
}

export default function App() {
  const dialog = useRef(null);
  const [frame, setFrame] = useState(1);
  const [scene, select] = useNavigation();
  const intro = Math.max(0, 1 - (frame - 1) / 40);
  const [selected, setSelected] = useState(photos[0]);
  const showGallery = () => {
    setSelected(photos[scene]);
    dialog.current.showModal();
  };
  const last = scene === photos.length - 1;
  const caption = scene && Math.abs(frame - photos[scene][0]) < 16 ? photos[scene][1] : '';
  const next = last ? 'Voltar ao início' : scene ? 'Ver ' + photos[scene + 1][1].toLowerCase() : 'Role para explorar';

  return (
    <main>
      <section className="hero" style={{ '--intro': intro }}>
        <Tour scene={scene} frame={frame} setFrame={setFrame} />
        <header>
          <button hidden={!intro} className="brand" onClick={() => select(0)}>
            <svg viewBox="0 0 64 56" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M3 37H61M14 37a18 18 0 0 1 36 0M32 2v11M10 9l7 9M54 9l-7 9M2 23l8 4M62 23l-8 4M8 45q6-4 12 0t12 0 12 0 12 0M8 52q6-4 12 0t12 0 12 0 12 0"/>
            </svg>
            Casa Brisa
          </button>
          <nav hidden={!intro}>
            <button onClick={() => select(0)}>A casa</button>
            <button onClick={() => select(1)}>Ambientes</button>
            <button onClick={showGallery}>Galeria</button>
          </nav>
          <a className="visit" href={'https://wa.me/5581985204507?text=' + message} target="_blank" rel="noreferrer">
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path fill="none" stroke="currentColor" strokeWidth="1.6" d="M3.7 17.2a10 10 0 1 1 3.4 3.4L2 22z"/>
              <path d="M8 6.5q.8-.4 1.2.4l1.1 2.5q.2.5-.9 1.6 1.1 2.4 3.9 3.5l1.2-1.4q.3-.3.8 0l2.4 1.2q.6.3.2 1.5c-1 3-5 1.6-7.7-.5S4.5 8.3 8 6.5"/>
            </svg>
            Agendar visita
          </a>
        </header>
        <div className="intro">
          <h1>Seu tempo,<br/><em>no seu ritmo.</em></h1>
          <p>Piscina, varanda e um quintal só para você.</p>
        </div>
        {caption && <h2 key={caption}>{caption}</h2>}
        <div className="stops" role="group" aria-label="Paradas do passeio">
          {photos.map(([, label], index) => (
            <button key={label} aria-label={label} title={label}
              aria-current={scene === index ? 'step' : undefined}
              onClick={() => select(index)} />
          ))}
        </div>
        <footer>
          <button onClick={() => select((scene + 1) % photos.length)}>
            <span className="circle"><ArrowDown style={{rotate: last ? '180deg' : '0deg'}} /></span>
            {next}
          </button>
          <button onClick={showGallery}><ImageIcon strokeWidth={1.5}/>Ver fotos</button>
        </footer>
        <Gallery dialog={dialog} selected={selected} select={setSelected} />
      </section>
    </main>
  );
}
