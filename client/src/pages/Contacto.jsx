import ContactForm from '../components/ContactForm.jsx';
import './Contacto.css';

// Página estática: el formulario (con su lógica) vive en ContactForm.jsx;
// acá solo se acomoda al lado de la tarjeta con los datos de contacto.
function Contacto() {
  return (
    <main className="contacto">
      <div className="contacto-encabezado">
        <h1>Contactanos</h1>
        <p className="texto-cuerpo">
          Estamos para ayudarte. Dejanos tu consulta y te responderemos a la brevedad.
        </p>
      </div>

      <div className="contacto-contenido">
        <ContactForm />

        <section className="contacto-informacion">
          <h2>Información de Contacto</h2>

          <div className="dato-contacto">
            <h3>Dirección</h3>
            <address className="texto-cuerpo">Av. San Juan 2847, San Cristóbal, CABA</address>
          </div>

          <div className="dato-contacto">
            <h3>Horarios</h3>
            <p className="texto-cuerpo">Lunes a viernes: 10 a 19 hs.</p>
            <p className="texto-cuerpo">Sábados: 10 a 14 hs.</p>
          </div>

          <div className="dato-contacto">
            <h3>Contacto digital</h3>
            <p className="texto-cuerpo">
              Email general:{' '}
              <a href="mailto:info@hermanosjota.com.ar">info@hermanosjota.com.ar</a>
            </p>
            <p className="texto-cuerpo">
              Email ventas:{' '}
              <a href="mailto:ventas@hermanosjota.com.ar">ventas@hermanosjota.com.ar</a>
            </p>
            <p className="texto-cuerpo">
              Instagram:{' '}
              <a
                href="https://www.instagram.com/hermanosjota_ba"
                target="_blank"
                rel="noopener noreferrer"
              >
                @hermanosjota_ba
              </a>
            </p>
            <p className="texto-cuerpo">
              WhatsApp:{' '}
              <a href="https://wa.me/541145678900" target="_blank" rel="noopener noreferrer">
                +54 11 4567-8900
              </a>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}

export default Contacto;
