import { Icon } from '@/components/Icon';
import { Reveal, SplitHeading } from '@/components/motion';
import { RequestLink } from '@/components/links';
import { ContentIcon } from '@/components/Icon';
import { useSite } from '@/components/SiteProvider';
import { telHref } from '@/lib/text';

export function Contact() {
    const { settings } = useSite();
    const ways = [
        ['pin', 'Visit', [{ text: settings.office_address }]],
        ['phone', 'Phone', [{ text: settings.contact_phone, href: telHref(settings.contact_phone) }]],
        [
            'mail',
            'Email',
            [settings.contact_email, settings.contact_email_alt]
                .filter(Boolean)
                .map((e) => ({ text: e, href: `mailto:${e}` })),
        ],
        ['clock', 'Office hours', [{ text: settings.office_hours }]],
    ].filter(([, , items]) => items[0]?.text);
    return (
        <section className="contact band" id="contact" aria-labelledby="ct-title">
            <div className="wrap grid">
                <Reveal className="rv">
                    <span className="kicker">Contact us</span>
                    <SplitHeading id="ct-title">Better planning starts with a conversation.</SplitHeading>
                    <p className="lede" id="ctLede" style={{ marginTop: '18px' }}>
                        Data requests, technical assistance, consultations or partnerships: send us a note and
                        the right person will get back to you.
                    </p>
                    <div className="ct-cta">
                        <RequestLink request="message" as="button" className="btn btn-primary" id="ctOpen">
                            Send a message
                            <Icon name="send" />
                        </RequestLink>
                    </div>
                    <div className="ways" id="ways">
                        {ways.map(([icon, label, items]) => (
                            <div className="way glass" key={label}>
                                <ContentIcon name={icon} strokeWidth={2} />
                                <div>
                                    <b>{label}</b>
                                    {items.map(({ text, href }) =>
                                        href ? (
                                            <a href={href} key={text}>
                                                {text}
                                            </a>
                                        ) : (
                                            <span key={text}>{text}</span>
                                        ),
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </Reveal>
            </div>
        </section>
    );
}
