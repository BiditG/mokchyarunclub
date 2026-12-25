import Link from "next/link";
import {Page} from "@/components/page";

export default function About(){
 return <Page title="ABOUT MOKCHYA">
 <div className="about-story">
 <p className="lead">Every person. Every pace. One community.</p>
 <div className="about-intro"><h2>Our story</h2><p>Mokchya Run Club is a running community rooted in Kathmandu, Nepal. We come together to explore our streets, move at our own pace and build friendships along the way.</p></div>
 <div className="about-values"><article><h2>Movement for everyone</h2><p>First run or familiar route, there is room for you. Walk, jog or run at a pace that feels right.</p></article><article><h2>Community first</h2><p>We value showing up for one another, sharing the route and making new runners feel welcome.</p></article><article><h2>Rooted in Nepal</h2><p>Our runs connect us to the neighborhoods, landscapes and people around us.</p></article></div>
 <div className="about-next"><h2>Come run with us</h2><p>Explore a community run or become a member to introduce yourself.</p><div><Link className="cta" href="/runs">Explore events →</Link><Link className="text-link" href="/join">Become a member →</Link></div></div>
 </div></Page>
}
