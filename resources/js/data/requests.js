/* Wording of the request pop-up for each place that opens it. */
const REPLY = 'You’ll get a reference number, and PPDO staff will reply within 2–3 regular working days.';

export const REQUESTS = {
    message: {
        kicker: 'Contact us',
        title: 'Send PPDO a message',
        lede: 'Data requests, technical assistance, consultations or partnerships. You’ll get a reference number, and the right person will get back to you.',
        placeholder: 'Tell us what you need and for which municipality or barangay.',
        label: 'Contact form',
        topic: '',
    },
    document: {
        kicker: 'Data request',
        title: 'Request a document or dataset',
        lede: `Tell us which document, statistic, map or dataset you need and for what purpose. ${REPLY}`,
        placeholder:
            'Which document or dataset do you need, for which municipality or sector, and in what format?',
        label: 'Data request form',
        topic: 'Data request',
    },
    order: {
        kicker: 'Data request',
        title: 'Request an executive order or resolution',
        lede: `Tell us which executive order or resolution you need (number, year or subject). ${REPLY}`,
        placeholder: 'Which executive order or resolution do you need, and for what purpose?',
        label: 'Data request form',
        topic: 'Data request',
    },
    plan: {
        kicker: 'Plan request',
        title: 'Request a plan, annex or dataset',
        lede: `Tell us which plan, edition, annex or dataset you need and for what purpose. ${REPLY}`,
        placeholder:
            'Which plan, edition, annex table or dataset do you need, for which municipality or sector, and in what format?',
        label: 'Plan request form',
        topic: 'Data request',
    },
    map: {
        kicker: 'Map request',
        title: 'Can’t find the map you need?',
        lede: `Tell us which map, area and format you need. ${REPLY}`,
        placeholder:
            'Which map do you need (for example a hazard, land use or road map), for which municipality or barangay, and in what format?',
        label: 'Map request form',
        topic: 'Data request',
    },
};
