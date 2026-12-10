import Link from 'next/link';
import { EMAIL, FACEBOOK, PHONE, PHONE_HREF, WHATSAPP } from '@/lib/site';

export default function Footer() {
  return (
    <footer className="foot" id="kontakt-foot" data-hide-fcta="">
      <div className="container">
        <div className="foot-top">
          <div>
            <img
              className="flogo"
              src="/assets/img/logo-ukal.webp"
              alt="UKAL Remonty — kompleksowe wykończenia wnętrz, Łódź i okolice"
              width={88}
              height={88}
              decoding="async"
            />
            <h4>Zadzwoń — zrobimy to dobrze.</h4>
            <a className="big-tel" href={PHONE_HREF}>
              {PHONE}
            </a>
          </div>
          <div>
            <h4>Kontakt</h4>
            <ul>
              <li>
                <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
              </li>
              <li>
                <a href={WHATSAPP}>WhatsApp</a>
              </li>
              <li>
                <a href={FACEBOOK}>Facebook</a>
              </li>
              <li>Łódź i okolice</li>
            </ul>
          </div>
          <div>
            <h4>Strona</h4>
            <ul>
              <li>
                <Link href="/uslugi">Usługi</Link>
              </li>
              <li>
                <Link href="/realizacje">Realizacje</Link>
              </li>
              <li>
                <Link href="/jak-pracujemy">Jak pracujemy</Link>
              </li>
              <li>
                <Link href="/wycena">Wycena online</Link>
              </li>
              <li>
                <a href="/panel-klienta">Panel klienta</a>
              </li>
            </ul>
          </div>
        </div>
        <div className="foot-bot">
          <span>© 2026 UKAL Remonty · Kompleksowe wykończenia wnętrz · Łódź i okolice</span>
          <span>
            <a href="/admin">Panel firmy</a> · Polityka prywatności
          </span>
        </div>
      </div>
    </footer>
  );
}
