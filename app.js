const hotels = [
    { id: 1, name: 'Hill View Inn', city: 'Ooty', price: 2200 },
    { id: 2, name: 'City Comfort', city: 'Coimbatore', price: 1800 },
    { id: 3, name: 'Marina Stay', city: 'Chennai', price: 2600 },
    { id: 4, name: 'Green Valley', city: 'Ooty', price: 3000 },
    { id: 5, name: 'Central Lodge', city: 'Coimbatore', price: 1500 },
    { id: 6, name: 'Bay Breeze', city: 'Chennai', price: 2100 }
];

const $ = id => document.getElementById(id);
let selected = null;
let bookings = [];

try {
    bookings = JSON.parse(localStorage.getItem('stayBookings') || '[]');
    if (!Array.isArray(bookings)) bookings = [];
} catch {
    bookings = [];
}

const today = new Date().toLocaleDateString('en-CA');
$('from').min = today;
$('to').min = today;

function nights(a, b) {
    return Math.round((Date.parse(b + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 86400000);
}

function overlap(a, b, c, d) {
    return a < d && c < b;
}

function available(h, a, b) {
    return !bookings.some(x =>
        x.hotelId === h.id &&
        x.status === 'Booked' &&
        overlap(a, b, x.from, x.to)
    );
}

function render() {
    let a = $('from').value;
    let b = $('to').value;
    let city = $('city').value;
    let n = nights(a, b);

    $('booking').hidden = true;
    $('message').textContent = '';

    if (!a || !b || a < today || n < 1 || n > 30) {
        $('rooms').replaceChildren();
        $('message').textContent = 'Choose valid dates (1 to 30 nights, starting today or later).';
        return;
    }

    const list = hotels.filter(h =>
        (!city || h.city === city) && available(h, a, b)
    );

    $('rooms').replaceChildren();
    if (!list.length) {
        $('message').textContent = 'No available rooms for these dates.';
    }

    list.forEach(h => {
        const card = document.createElement('article');
        card.className = 'card';

        const title = document.createElement('h3');
        title.textContent = h.name;

        const desc = document.createElement('p');
        desc.textContent = h.city + ' | Rs. ' + h.price + ' per night';

        const total = document.createElement('p');
        total.textContent = n + ' nights | Total: Rs. ' + (n * h.price);

        const btn = document.createElement('button');
        btn.textContent = 'Book this room';
        btn.onclick = () => {
            selected = h;
            $('summary').textContent = h.name + ' | ' + n + ' nights | Rs. ' + (n * h.price);
            $('booking').hidden = false;
            $('booking').scrollIntoView({ behavior: 'smooth' });
        };

        card.append(title, desc, total, btn);
        $('rooms').append(card);
    });
}

$('search').addEventListener('submit', e => {
    e.preventDefault();
    render();
});

$('from').addEventListener('change', () => {
    $('to').min = $('from').value || today;
});

$('reserve').addEventListener('submit', e => {
    e.preventDefault();
    const a = $('from').value;
    const b = $('to').value;

    if (!selected || !available(selected, a, b)) {
        alert('Room unavailable. Search again.');
        render();
        return;
    }

    const entry = {
        ref: 'ST' + Date.now(),
        hotelId: selected.id,
        hotel: selected.name,
        from: a,
        to: b,
        guest: $('name').value.trim(),
        email: $('email').value.trim(),
        total: nights(a, b) * selected.price,
        status: 'Booked'
    };

    if (!entry.guest) return;

    bookings.push(entry);
    save();
    $('reserve').reset();
    $('booking').hidden = true;
    alert('Demo booking confirmed: ' + entry.ref);
    render();
    history();
});

function save() {
    localStorage.setItem('stayBookings', JSON.stringify(bookings));
}

function history() {
    $('history').replaceChildren();

    if (!bookings.length) {
        $('history').textContent = 'No bookings yet.';
        return;
    }

    bookings.forEach(b => {
        const p = document.createElement('p');
        p.textContent = b.ref + ' | ' + b.hotel + ' | ' + b.from + ' to ' + b.to +
            ' | Rs. ' + b.total + ' | ' + b.status + ' ';

        if (b.status === 'Booked') {
            const btn = document.createElement('button');
            btn.textContent = 'Cancel';
            btn.onclick = () => {
                b.status = 'Cancelled';
                save();
                history();
                if ($('from').value && $('to').value) render();
            };
            p.append(btn);
        }

        $('history').append(p);
    });
}

history();