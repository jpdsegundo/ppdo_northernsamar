import { About } from '@/components/home/About';
import { Agenda } from '@/components/home/Agenda';
import { Contact } from '@/components/home/Contact';
import { Hero } from '@/components/home/Hero';
import { Library } from '@/components/home/Library';
import { Numbers } from '@/components/home/Numbers';
import { Services } from '@/components/home/Services';
import { TownMapSection } from '@/components/home/TownMapSection';
import { Updates } from '@/components/home/Updates';

export default function Home() {
    return (
        <main id="home">
            <Hero />
            <About />
            <Services />
            <Numbers />
            <TownMapSection />
            <Agenda />
            <Library />
            <Updates />
            <Contact />
        </main>
    );
}
