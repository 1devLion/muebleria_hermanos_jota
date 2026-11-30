// client/src/pages/Inicio.jsx
import Hero from '../components/Hero.jsx';
import { ProductList } from '../components/ProductList.jsx';
import './Inicio.css';

function Inicio({ onAddToCart }) {
  return (
    <main>
      <Hero />

      {/* Franja "Nuestra historia" (contenido estático, estilos en Inicio.css) */}
      <section className="historia">
        <div className="historia-contenido">
          <h2 className="titulo-principal">Nuestra historia</h2>
          <p className="texto-cuerpo">
            Hace más de 6 décadas, en 1960, Juan José fundó en Buenos Aires una pequeña
            carpintería que llevaba su apellido y su pasión por el trabajo artesanal.
            Lo que empezó como un modesto taller pronto se transformó en la reconocida
            Mueblería Hermanos Jota. Hoy, bajo la dirección de Carla —tercera generación
            comprometida con la tradición familiar— seguimos trabajando bajo los
            principios del diseño mid-century: líneas limpias, materiales nobles,
            funcionalidad clara y estética atemporal.
          </p>
        </div>
      </section>

      <section className="productos-destacados">
        <h2>Productos destacados</h2>
        <ProductList limit={3} onAddToCart={onAddToCart} />
      </section>
    </main>
  );
}

export default Inicio;
