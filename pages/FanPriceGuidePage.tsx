import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getProducts } from '../services/backend';
import type { Product } from '../types';
import { removeJsonLd, setJsonLd, setSeoMetadata } from '../services/seo';
import './FanPriceGuidePage.css';
import tp09Image from '../assets/images/fan-hero-tp09-cutout.webp';
import q8Image from '../assets/images/fan-hero-q8pro-cutout.webp';
import wallImage from '../assets/images/red-fan-home.webp';
import breezeImage from '../assets/images/towerfan.webp';
import qgImage from '../assets/images/mainfan.webp';

const fans = [
  ['1. Cooling-only BLDC bladeless fan', 'The FutureX TP02 PLUS', '45W BLDC motor, adjustable airflow and oscillation, touch panel and remote.', 'Pick it if you only need a breeze and want to skip paying for a heater.', '₹10,800', '₹12,799', '₹1,999.00', '/product/tfx-breeze-pro'],
  ['2. Hot and cool wall fan', 'The FutureX 4319B Wall Mount', 'PTC ceramic heating, 3 heat levels, 3 speeds, 180° airflow ring, auto oscillation, carbon filter, remote and 9-hour timer.', 'Worth it when floor space is tight and you want the fan up on the wall.', '₹11,699.10', '₹13,999', '₹2,299.90', '/product/tfx-airwall-pro'],
  ['3. Wide-sweep hot and cool tower fan', 'The FutureX TP09 PRO', 'PTC ceramic heating, 10 airflow speeds, 180° oscillation, remote and 9-hour timer.', 'A good fit for a shared room, thanks to its wide sweep.', '₹11,880', '₹13,860', '₹1,980.00', '/product/tfxhot-and-coolair-pro'],
  ['4. Adjustable-head hot and cool fan', 'The FutureX Q8 PRO', 'PTC ceramic heating, 180° adjustable head, 71° oscillation and remote control.', 'Choose it if you like to aim air exactly where you sit or sleep.', '₹11,999', '₹13,999', '₹2,000.00', '/product/tfx-advance'],
  ['5. Top-priced hot and cool tower fan', 'The FutureX QG830', 'Brushless motor, PTC ceramic heating, 10 cooling speeds, remote and 9-hour timer.', 'Worth the step up for fine speed control with heating for winter.', '₹12,599.10', '₹15,999', '₹3,399.90', '/product/tfx-smart-10x-air'],
];
const fanImages = [breezeImage, wallImage, tp09Image, q8Image, qgImage];
const faqs = [
  ['Which The FutureX fan should I buy for my home?', 'Choose TP02 PLUS if you want cooling only, 4319B if you need a wall-mounted fan, TP09 PRO for wide room coverage, Q8 PRO for directed airflow, or QG830 for fine speed control with heating.'],
  ['Which fan is best for a bedroom?', 'Look for quiet everyday airflow, a remote and a timer. The 4319B, TP09 PRO and QG830 list a 9-hour timer; choose the model that best fits your room and installation preference.'],
  ['Should I choose cooling-only or hot-and-cool?', 'Choose TP02 PLUS if you only need a breeze. Choose a hot-and-cool model if you want one appliance for summer airflow and winter warmth.'],
  ['Is the wall-mount fan worth buying?', 'The 4319B is a strong choice when floor space is limited. It puts the fan on the wall while adding hot-and-cool operation, remote control and a timer.'],
  ['Which fan gives the best value?', 'Value depends on the feature you will use most: TP02 PLUS costs less for cooling-only use, while the hot-and-cool models add heating, timers and more control.'],
  ['Why should I buy a The FutureX bladeless fan now?', 'You get five choices from ₹10,800, listed savings of up to ₹3,399.90 and no exposed blades. Pick your model above and order it today.'],
  ['Should I buy the TP09 PRO?', 'Yes, if you want one fan for warm days and winter: 10 airflow speeds, 180° oscillation, heating, remote and timer for ₹11,880.'],
  ['Which fan should I order if I am still unsure?', 'Order the TP02 PLUS if you only need cooling. Choose the TP09 PRO if you also want heat.'],
  ['Is a tower fan AC the same as an air conditioner?', 'No. A tower fan moves air to make you feel cooler but does not lower the room temperature like an air conditioner.'],
  ['Which of these fans can heat a room?', 'The 4319B, TP09 PRO, Q8 PRO and QG830 have hot and cool modes. The TP02 PLUS is for cooling.'],
  ['Do they use more power in hot mode?', 'Yes. Heating draws far more electricity than the fan alone, so use the timer and check the rated wattage.'],
  ['Which one is a wall fan?', 'The 4319B is the wall-mount model.'],
  ['What is a BLDC fan?', 'It uses a brushless DC motor, which generally uses less power than a conventional fan motor of similar output.'],
  ['Which is the best bladeless tower fan for home in this range?', 'It depends on your need: TP02 PLUS for cooling only, 4319B for wall mounting, TP09 PRO for 180° oscillation, Q8 PRO for an adjustable head, and QG830 for 10 cooling speeds with heating.'],
  ['What is the price of The FutureX bladeless fans?', 'As of 30 December 2026, the five models here cost ₹10,800 to ₹12,599.10.'],
  ['Is a hot and cool bladeless fan worth it?', 'It is worth considering if you want heating and cooling from one appliance. If you only need a breeze, the TP02 PLUS costs less.'],
  ['Which fan is good for a bedroom?', 'Look for a timer and remote. The 4319B, TP09 PRO and QG830 list a 9-hour timer.'],
  ['Which fan saves floor space?', 'The 4319B mounts on the wall. The tower models have a slim upright shape.'],
  ['Are bladeless fans safe for children?', 'There are no exposed blades, but supervise children, especially around hot mode, and never cover the air outlet.'],
  ['Can I use a hot and cool fan in winter and summer?', 'Yes. Use heating in winter and fan-only mode in warm weather.'],
  ['How much electricity does a heater fan use?', 'Divide the wattage by 1,000 to get units per hour. A 1,300 W setting uses about 1.3 units and a 1,950 W setting about 1.95 units.'],
  ['How do I clean a bladeless fan?', 'Unplug it, let it cool, then wipe the body and outlet with a dry soft cloth. Clean the air inlet as the manual advises.'],
  ['Is a bladeless fan noisy?', 'It still has a motor inside, so it makes some sound, more at higher speeds.'],
  ['What should I check before buying a tower fan?', 'Check wattage, speeds, oscillation, timer, remote, warranty and room size.'],
  ['What warranty do the fans have?', 'The TP02 PLUS, 4319B, TP09 PRO and QG830 list a 1-year limited motor warranty. Check the Q8 PRO product page for its terms.'],
  ['Is there a discount for paying online?', 'The TP02 PLUS, 4319B, TP09 PRO and QG830 list a flat ₹200 off on UPI, card and wallet payments, as of 30 December 2026.'],
];

export const FanPriceGuidePage: React.FC = () => {
  const [catalog, setCatalog] = useState<Product[]>([]);
  useEffect(() => { getProducts().then(setCatalog).catch(() => setCatalog([])); }, []);
  useEffect(() => {
    const isBengaluruPage = window.location.pathname === '/blog/bladeless-tower-fans-by-price-bengaluru-karnataka-560100';
    const canonicalPath = isBengaluruPage ? '/blog/bladeless-tower-fans-by-price-bengaluru-karnataka-560100' : '/blog/bladeless-tower-fans-by-price';
    setSeoMetadata({ title: 'Bladeless Tower Fans for Home: Worth It, Picked by Price', exactTitle: true, description: 'Compare five The FutureX bladeless tower and wall fans by features, price, heating, cooling and room fit.', path: canonicalPath, type: 'article' });
    setJsonLd('fan-price-guide-json-ld', { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: 'Bladeless Tower Fans for Home: Worth It, Picked by Price', description: 'Compare five The FutureX bladeless tower and wall fans, from the BLDC TP02 PLUS to hot and cool models, ordered by price.', datePublished: '2026-12-30', mainEntityOfPage: `https://thefuturex.in${canonicalPath}`, publisher: { '@type': 'Organization', name: 'TheFutureX' }, about: { '@type': 'ItemList', itemListElement: fans.map(([,, ,,,, ,href], index) => ({ '@type': 'ListItem', position: index + 1, url: `https://thefuturex.in${href}` })) } });
    return () => removeJsonLd('fan-price-guide-json-ld');
  }, []);
  const imageFor = (href: string, fallback: string) => {
    const slug = href.split('/').pop();
    return catalog.find(product => product.slug === slug)?.images?.[0] || fallback;
  };
  return <main className="fan-price-guide"><article>
  <header><p className="fan-guide-kicker">The FutureX · Fan buying guide</p><h1>Bladeless Tower Fans for Home: Worth It, Picked by Price</h1><p>Looking for a <strong>tower fan for home</strong>? The FutureX <strong>bladeless tower fan</strong> range here starts with a cooling-only <strong>BLDC fan</strong> at ₹10,800 and goes up to a hot and cool model at ₹12,599.10. Here they are from lowest to highest price (as of 30 December 2026).</p></header>
  <aside><strong>Quick answer:</strong> The FutureX bladeless fans cost ₹10,800 to ₹12,599.10. Choose TP02 PLUS for cooling only, 4319B for a wall fan, or QG830 for heating with 10 cooling speeds.</aside>
  {fans.map(([eyebrow, name, features, why, price, mrp, save, href], index) => <section className="fan-guide-product" key={name}><div><small>{eyebrow}</small><h2>{name}</h2><ul>{features.split(', ').map(item => <li key={item}>{item}</li>)}</ul><p className="fan-guide-worth"><strong>Why it is worth it:</strong> {why}</p><p className="fan-guide-price">{price} <s>{mrp}</s><br/><strong>You save {save}</strong></p><small>₹200 off on online payment · 1-year limited motor warranty</small><p><Link className="fan-guide-outline" to={href}>View {name.replace('The FutureX ', '')}</Link></p></div><div className="fan-guide-visual"><img src={imageFor(href, fanImages[index])} alt={name} loading="lazy"/><Link className="fan-guide-photo-link" to={href}>See photos</Link></div></section>)}
  <section className="fan-guide-spotlight"><small>Featured pick</small><h2>TP09 PRO: the tower fan for every season</h2><p>Searching for a <strong>tower fan AC</strong> alternative for comfort? The TP09 PRO combines 10 airflow speeds, 180° oscillation, PTC ceramic heating, a remote and a 9-hour timer at ₹11,880. It is not an air conditioner.</p><Link to="/product/tfxhot-and-coolair-pro">View TP09 PRO</Link></section>
  <section className="fan-guide-market"><small>TP09 PRO prices and social proof</small><h2>Compare TP09 PRO prices before you buy</h2><div className="fan-guide-material-card"><h3>Materials &amp; build</h3><p>ABS body with a premium matte-finish air loop, perforated ABS intake grille and reinforced ABS base housing. Inside, the fan combines a BLDC motor with a PTC ceramic heating element for hot-and-cool operation.</p></div><div className="fan-guide-price-card"><p><strong>TheFutureX website</strong></p><p>Online payment: <strong>₹11,680</strong></p><p>Cash on delivery: <strong>₹11,880</strong></p><p>Razorpay EMI: from <strong>₹1,320 now</strong> for 9 months; total order value ₹11,880.</p><p><strong>Flipkart</strong></p><p>Listed price: <strong>₹14,205</strong> (MRP ₹15,500; price may change).</p></div><div className="fan-guide-emi-card"><p className="fan-guide-emi-label">Pay with Razorpay EMI</p><h3>Pay only ₹1,320 now</h3><p className="fan-guide-emi-note">Indicative split. Final EMI plans, bank eligibility, interest, and charges are shown by Razorpay at checkout.</p><div className="fan-guide-emi-options"><div><span className="fan-guide-emi-ring">75%</span><strong>₹3,960</strong><small>3 Months</small></div><div><span className="fan-guide-emi-ring">50%</span><strong>₹1,980</strong><small>6 Months</small></div><div><span className="fan-guide-emi-ring">25%</span><strong>₹1,320</strong><small>9 Months</small></div></div><div className="fan-guide-emi-total"><span>Total order value</span><strong>₹11,880.00</strong></div><div className="fan-guide-emi-footer"><span>Razorpay secure</span><span>EMI options</span><span>Cards accepted</span></div></div><div className="fan-guide-link-row"><a href="https://www.flipkart.com/futurex-tp09-pro-12-months-warranty-bldc-motor-remote-silent-operation-ultra-high-speed-led-indicators-tower-fan/p/itm63090878457ac?pid=FANHE8ZUUMNZEMYS" target="_blank" rel="noreferrer">View TP09 PRO on Flipkart</a><a href="https://www.instagram.com/p/DhkuC3MyzFu/" target="_blank" rel="noreferrer">Instagram post 1</a><a href="https://www.instagram.com/p/Dd38IKqsccm/" target="_blank" rel="noreferrer">Instagram post 2</a></div></section>
  <section><h2>Which fan should you buy?</h2><table><tbody>{[['Cooling only','TP02 PLUS'],['Wall fan','4319B'],['Wide coverage','TP09 PRO'],['Aimed airflow','Q8 PRO'],['Speed control plus heat','QG830']].map(([a,b]) => <tr key={a}><td>{a}</td><td>{b}</td></tr>)}</tbody></table></section>
  <section><h2>Why are The FutureX fans worth it?</h2><ul><li><strong>Two seasons, one appliance:</strong> the four hot and cool models cool in warm weather and heat in winter.</li><li><strong>A clear price ladder:</strong> only ₹1,799.10 separates the cheapest and dearest fan, so choose by the feature you will use.</li><li><strong>Easy control:</strong> remote control, with timers on selected models.</li><li><strong>No exposed blades:</strong> a smooth design that is simple to wipe down.</li></ul></section>
  <section><small>Choose with confidence</small><h2>Questions before you buy</h2><p className="fan-guide-faq-intro">Compare the models by the way you plan to use your fan—cooling, heating, room coverage, installation and everyday control.</p>{faqs.map(([q,a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</section>
  <footer><strong>Ready for your new fan?</strong><div><Link to="/product/tfxhot-and-coolair-pro">Buy TP09 PRO</Link><Link to="/product/tfx-breeze-pro">Buy TP02 PLUS</Link></div><small>Published by TheFutureX.</small></footer>
</article></main>;
};
