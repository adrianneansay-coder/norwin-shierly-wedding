
window.WEDDING_RSVP_URL = "https://script.google.com/macros/s/AKfycby_TFLDIH8TnFJzEDzcDhqaJCyHehr-MN8xPnBptS-ySxFuNMhbXK9fZNoR2mWB2exk/exec";

document.addEventListener('DOMContentLoaded', function () {

    const form = document.getElementById('rsvpForm');
    const party = document.getElementById('party');
    const names = document.getElementById('names');
    const companions = document.getElementById('companions');
    const submit = document.getElementById('submit');

    if (!form || !party || !names || !companions || !submit) {
        return;
    }

    // Change the dropdown to additional guests.

    const partyLabel = form.querySelector('label[for="party"]');

    partyLabel.textContent =
        'Number of additional guests (excluding you)';

    party.innerHTML = '';

    for (let i = 0; i <= 8; i++) {

        const option = document.createElement('option');

        option.value = String(i + 1);

        option.textContent = i === 0
            ? '0 - Just me'
            : i + ' additional guest' + (i === 1 ? '' : 's');

        party.appendChild(option);
    }

    // Keep the original textarea for sending data,
    // but replace its visible appearance.

    names.hidden = true;
    names.style.display = 'none';
    names.removeAttribute('maxlength');
    names.required = false;

    const oldLabel = companions.querySelector('label');

    if (oldLabel) {
        oldLabel.remove();
    }

    const title = document.createElement('p');

    title.textContent = 'Names of accompanying guests *';
    title.style.fontWeight = '600';

    companions.prepend(title);

    const fields = document.createElement('div');

    fields.id = 'dynamicGuestFields';

    companions.appendChild(fields);

    const progress = document.createElement('p');

    progress.className = 'fine';
    progress.setAttribute('aria-live', 'polite');

    companions.appendChild(progress);

    // Match the existing Pearl & Mint design.

    const style = document.createElement('style');

    style.textContent = `
        #dynamicGuestFields {
            display: grid;
            gap: 16px;
            margin-top: 12px;
        }

        .additional-guest-field {
            display: grid;
            gap: 7px;
            animation: guestFieldAppear .4s ease both;
        }

        .additional-guest-field[hidden] {
            display: none !important;
        }

        .additional-guest-field input {
            width: 100%;
            box-sizing: border-box;
        }

        #rsvpForm button:disabled {
            opacity: .45;
            cursor: not-allowed;
            transform: none;
        }

        @keyframes guestFieldAppear {
            from {
                opacity: 0;
                transform: translateY(8px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }

        @media (prefers-reduced-motion: reduce) {
            .additional-guest-field {
                animation: none;
            }
        }
    `;

    document.head.appendChild(style);

    // Create eight individual guest name fields.

    const guestInputs = [];

    for (let i = 1; i <= 8; i++) {

        const wrapper = document.createElement('div');

        wrapper.className = 'additional-guest-field';

        const label = document.createElement('label');

        label.htmlFor = 'additionalGuest' + i;
        label.textContent = 'Guest ' + i + ' - Full name *';

        const input = document.createElement('input');

        input.type = 'text';
        input.id = 'additionalGuest' + i;
        input.placeholder = 'Enter guest ' + i + "'s full name";
        input.maxLength = 120;
        input.autocomplete = 'off';

        wrapper.appendChild(label);
        wrapper.appendChild(input);

        fields.appendChild(wrapper);

        guestInputs.push(input);
    }

    function validateGuests() {

        const attendance = form.querySelector(
            'input[name="attendance"]:checked'
        );

        const accepting = attendance &&
            attendance.value === 'Joyfully accepts';

        const declining = attendance &&
            attendance.value === 'Regretfully declines';

        const additional = accepting
            ? Number(party.value) - 1
            : 0;

        const completedNames = [];

        let completed = 0;

        guestInputs.forEach(function (input, index) {

            const visible = index < additional;

            input.parentElement.hidden = !visible;

            input.disabled = !visible;
            input.required = visible;

            const value = input.value.trim();

            input.setCustomValidity(
                visible && !value
                    ? 'Please enter this guest name.'
                    : ''
            );

            if (visible) {

                completedNames.push(value);

                if (value) {
                    completed++;
                }
            }
        });

        companions.hidden = additional === 0;

        names.disabled = additional === 0;
        names.required = false;

        names.value = JSON.stringify(completedNames);

        progress.textContent =
            completed + ' of ' + additional +
            ' additional guest names completed.';

        const primaryName =
            document.getElementById('guest').value.trim();

        const allComplete =
            primaryName !== '' &&
            (accepting || declining) &&
            completed === additional &&
            form.checkValidity();

        submit.disabled = !allComplete;

        submit.title = allComplete
            ? 'Send your RSVP'
            : 'Please complete all required fields';

        return allComplete;
    }

    form.addEventListener('input', validateGuests);
    form.addEventListener('change', validateGuests);

    form.addEventListener('submit', function (event) {

        if (!validateGuests()) {

            event.preventDefault();
            event.stopImmediatePropagation();

            form.reportValidity();

            return;
        }

    }, true);

    window.addEventListener('pageshow', validateGuests);

    validateGuests();

});
