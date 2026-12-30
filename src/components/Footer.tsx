import Image from "next/image";
import { CONTACT } from "@/data/content";
import type { SiteContactDTO } from "@/lib/cms";
import { AskButton } from "./Contact";

function Item({ icon, children }: { icon: string; children: React.ReactNode }) {
  return (
    <li>
      <Image src={`/footer/${icon}.svg`} width={16} height={16} alt="" />
      <span>{children}</span>
    </li>
  );
}

/** Footer from the Figma frame "Footer" (1440 x 703): three columns, a centred divider row, and a faint AML wordmark sitting on the bottom edge. */
export function Footer({
  contact = CONTACT,
  tagline = "AML Consumer Care – supported by AmLion Malaysia as its strategic manufacturing partner",
  credit = "Design & Developed by Opseek agency",
}: {
  contact?: SiteContactDTO;
  tagline?: string;
  credit?: string;
}) {
  const tel = contact.phone.replace(/[^+\d]/g, "");
  return (
    <footer className="ft">
      <div className="ft-inner">
        <div className="ft-cols">
          <div className="ft-brand">
            <Image src="/footer/logo.svg" width={121} height={46} alt="AML Consumer Care Ltd" />
            <p>{tagline}</p>
            <AskButton className="ft-btn" phone={contact.phone} />
          </div>

          <div className="ft-col">
            <h4>Headquarters</h4>
            <ul className="ft-addr">
              <Item icon="location">
                {contact.address.map((l, i) => <span key={l}>{l}{i < contact.address.length - 1 && <br />}</span>)}
              </Item>
            </ul>
          </div>

          <div className="ft-col">
            <h4>Contact</h4>
            <ul>
              <Item icon="call"><a href={`tel:${tel}`}>{contact.phone}</a></Item>
              <Item icon="globe"><a href={`mailto:${contact.email}`}>{contact.email}</a></Item>
              <Item icon="clock">{contact.hours}</Item>
            </ul>
          </div>
        </div>

        <div className="ft-bar">
          <span>© {new Date().getFullYear()} AML Consumer Care Ltd. All rights reserved.</span>
          <span>{credit}</span>
        </div>
      </div>

      <Image className="ft-mark" src="/footer/wordmark.svg" width={1440} height={390} alt="" aria-hidden="true" />
    </footer>
  );
}
