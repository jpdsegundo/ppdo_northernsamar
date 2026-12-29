import { REQUESTS } from '@/data/requests';
import { Icon } from '@/components/Icon';
import { Dialog } from './Dialog';
import { InquiryForm } from './InquiryForm';

export function RequestDialog({ request, onClose, onSent }) {
    const text = REQUESTS[request];
    return (
        <Dialog
            id="mreq"
            className="cdone mreq"
            open={Boolean(text)}
            onClose={onClose}
            labelledBy="request-title"
            initialFocus="#inquiry-name"
        >
            {text && (
                <div className="box">
                    <button className="icon-btn x" type="button" onClick={onClose} aria-label="Close">
                        <Icon name="close" />
                    </button>
                    <span className="kicker">{text.kicker}</span>
                    <h3 id="request-title">{text.title}</h3>
                    <p className="mr-lede">{text.lede}</p>
                    <section className="light mreq-body" id="mrSlot" aria-label={text.label}>
                        <InquiryForm
                            key={request}
                            topic={text.topic}
                            placeholder={text.placeholder}
                            onSent={onSent}
                        />
                    </section>
                </div>
            )}
        </Dialog>
    );
}

export function SentDialog({ receipt, onClose, onAgain }) {
    return (
        <Dialog
            id="cdone"
            className="cdone"
            open={Boolean(receipt)}
            onClose={onClose}
            labelledBy="sent-title"
            initialFocus="#sent-title"
        >
            {receipt && (
                <div className="box">
                    <button className="icon-btn x" type="button" onClick={onClose} aria-label="Close">
                        <Icon name="close" />
                    </button>
                    <span className="ok">
                        <Icon name="check" />
                    </span>
                    <h3 id="sent-title" tabIndex={-1}>
                        Request received
                    </h3>
                    <p>
                        Thanks, <span>{receipt.name}</span>. Your reference number is
                    </p>
                    <span className="ref">{receipt.ref}</span>
                    <div className="eta">
                        <Icon name="clock" />
                        <div>
                            <b>Processing time: 2–3 regular working days</b>
                            <span>Weekends and holidays are not counted.</span>
                        </div>
                    </div>
                    <p>
                        Keep your reference number for follow-ups. PPDO staff will reply to{' '}
                        <b>{receipt.email}</b>.
                    </p>
                    <div className="acts">
                        <button className="btn btn-primary" type="button" onClick={onClose}>
                            Done
                        </button>
                        <button className="btn btn-ghost" type="button" onClick={onAgain}>
                            Write another message
                        </button>
                    </div>
                </div>
            )}
        </Dialog>
    );
}
