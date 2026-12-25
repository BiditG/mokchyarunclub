import Image from "next/image";
import {chakras} from "@/data/chakras";

export function ChakraSection(){
 return <section className="section wrap chakra-section">
 <div className="eyebrow">02 — Movement</div>
 <h2 className="manifesto">THE SEVEN CHAKRAS</h2>
 <p className="chakra-intro">Chakras are subtle centres described in several yoga and tantric traditions. Their descriptions vary across texts and lineages. Explore this familiar seven-centre interpretation through the Mokchya running experience.</p>
 <div className="chakra-grid">{chakras.map((c,i)=><article className="chakra-card" key={c.name}>
 <div className="chakra-art"><Image src={`/images/Chakras/${c.image}`} alt={`${c.name} chakra illustration`} width={240} height={240}/></div>
 <span className="eyebrow">0{i+1} · {c.title}</span><h3>{c.name}</h3><p>{c.description}</p><p className="chakra-reflection"><strong>On the run</strong><br/>{c.reflection}</p>
 </article>)}</div>
 <p className="chakra-source">Cultural references <a href="https://web.stanford.edu/class/history11sc/pdfs/yantra.pdf">Stanford · Tantra and yantra</a> · <a href="https://ignca.gov.in/Asi_data/88129.pdf#page=62">IGNCA · Elements of Indian Art</a>. Running reflections are Mokchya interpretations.</p>
 </section>
}
