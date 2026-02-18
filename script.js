// Contact Management App - JavaScript

class ContactManager {
    constructor() {
        this.contacts = this.loadFromLocalStorage();
        this.editingId = null;
        this.init();
    }

    init() {
        // Get DOM elements
        this.form = document.getElementById('contactForm');
        this.contactsList = document.getElementById('contactsList');
        this.searchBox = document.getElementById('searchBox');
        this.sortBy = document.getElementById('sortBy');
        this.contactCount = document.getElementById('contactCount');
        this.clearBtn = document.getElementById('clearBtn');

        // Event listeners
        this.form.addEventListener('submit', (e) => this.handleAddContact(e));
        this.searchBox.addEventListener('input', () => this.displayContacts());
        this.sortBy.addEventListener('change', () => this.displayContacts());
        this.clearBtn.addEventListener('click', () => this.cancelEdit());

        // Initial display
        this.displayContacts();
    }

    handleAddContact(e) {
        e.preventDefault();

        const firstName = document.getElementById('firstName').value.trim();
        const lastName = document.getElementById('lastName').value.trim();
        const email = document.getElementById('email').value.trim();
        const phone = document.getElementById('phone').value.trim();
        const address = document.getElementById('address').value.trim();
        const city = document.getElementById('city').value.trim();

        // Validation
        if (!firstName || !lastName || !email || !phone) {
            alert('Please fill in all required fields!');
            return;
        }

        if (!this.isValidEmail(email)) {
            alert('Please enter a valid email!');
            return;
        }

        if (!this.isValidPhone(phone)) {
            alert('Please enter a valid phone number!');
            return;
        }

        if (this.editingId) {
            // Update existing contact
            this.updateContact(firstName, lastName, email, phone, address, city);
        } else {
            // Add new contact
            const contact = {
                id: Date.now(),
                firstName,
                lastName,
                email,
                phone,
                address,
                city,
                dateAdded: new Date().toLocaleDateString()
            };

            this.contacts.push(contact);
        }

        this.saveToLocalStorage();
        this.form.reset();
        this.cancelEdit();
        this.displayContacts();
    }

    updateContact(firstName, lastName, email, phone, address, city) {
        const contact = this.contacts.find(c => c.id === this.editingId);
        if (contact) {
            contact.firstName = firstName;
            contact.lastName = lastName;
            contact.email = email;
            contact.phone = phone;
            contact.address = address;
            contact.city = city;
        }
    }

    deleteContact(id) {
        if (confirm('Are you sure you want to delete this contact?')) {
            this.contacts = this.contacts.filter(c => c.id !== id);
            this.saveToLocalStorage();
            this.displayContacts();
        }
    }

    editContact(id) {
        const contact = this.contacts.find(c => c.id === id);
        if (contact) {
            document.getElementById('firstName').value = contact.firstName;
            document.getElementById('lastName').value = contact.lastName;
            document.getElementById('email').value = contact.email;
            document.getElementById('phone').value = contact.phone;
            document.getElementById('address').value = contact.address;
            document.getElementById('city').value = contact.city;

            this.editingId = id;
            this.clearBtn.style.display = 'inline-block';
            document.getElementById('firstName').focus();

            // Scroll to form
            document.querySelector('.form-section').scrollIntoView({ behavior: 'smooth' });
        }
    }

    cancelEdit() {
        this.editingId = null;
        this.clearBtn.style.display = 'none';
        this.form.reset();
    }

    displayContacts() {
        let filtered = this.filterContacts();
        filtered = this.sortContacts(filtered);

        this.contactCount.textContent = filtered.length;

        if (filtered.length === 0) {
            this.contactsList.innerHTML = '<div class="empty-state"><p>No contacts found. Add one to get started!</p></div>';
            return;
        }

        this.contactsList.innerHTML = filtered.map(contact => this.createContactCard(contact)).join('');

        // Add event listeners to buttons
        document.querySelectorAll('.btn-edit').forEach(btn => {
            btn.addEventListener('click', () => this.editContact(parseInt(btn.dataset.id)));
        });

        document.querySelectorAll('.btn-danger').forEach(btn => {
            btn.addEventListener('click', () => this.deleteContact(parseInt(btn.dataset.id)));
        });
    }

    filterContacts() {
        const searchTerm = this.searchBox.value.toLowerCase();

        return this.contacts.filter(contact => {
            const fullName = `${contact.firstName} ${contact.lastName}`.toLowerCase();
            const email = contact.email.toLowerCase();
            return fullName.includes(searchTerm) || email.includes(searchTerm);
        });
    }

    sortContacts(contacts) {
        const sortType = this.sortBy.value;
        const sorted = [...contacts];

        switch (sortType) {
            case 'name':
                sorted.sort((a, b) => {
                    const nameA = `${a.firstName} ${a.lastName}`.toLowerCase();
                    const nameB = `${b.firstName} ${b.lastName}`.toLowerCase();
                    return nameA.localeCompare(nameB);
                });
                break;
            case 'email':
                sorted.sort((a, b) => a.email.localeCompare(b.email));
                break;
            case 'added':
                sorted.sort((a, b) => b.id - a.id);
                break;
        }

        return sorted;
    }

    createContactCard(contact) {
        return `
            <div class="contact-card">
                <div class="contact-header">
                    <div class="contact-name">${contact.firstName} ${contact.lastName}</div>
                    <div class="contact-actions">
                        <button class="btn btn-edit" data-id="${contact.id}">✏️ Edit</button>
                        <button class="btn btn-danger" data-id="${contact.id}">🗑️ Delete</button>
                    </div>
                </div>
                <div class="contact-info">
                    <div class="info-item">
                        <span class="info-label">📧 Email:</span>
                        <span><a href="mailto:${contact.email}" style="color: #667eea; text-decoration: none;">${contact.email}</a></span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">📱 Phone:</span>
                        <span><a href="tel:${contact.phone}" style="color: #667eea; text-decoration: none;">${contact.phone}</a></span>
                    </div>
                    ${contact.address ? `
                    <div class="info-item">
                        <span class="info-label">📍 Address:</span>
                        <span>${contact.address}</span>
                    </div>
                    ` : ''}
                    ${contact.city ? `
                    <div class="info-item">
                        <span class="info-label">🏙️ City:</span>
                        <span>${contact.city}</span>
                    </div>
                    ` : ''}
                    <div class="info-item">
                        <span class="info-label">📅 Added:</span>
                        <span>${contact.dateAdded}</span>
                    </div>
                </div>
            </div>
        `;
    }

    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    isValidPhone(phone) {
        const phoneRegex = /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/;
        return phoneRegex.test(phone) || phone.length >= 10;
    }

    saveToLocalStorage() {
        localStorage.setItem('contacts', JSON.stringify(this.contacts));
    }

    loadFromLocalStorage() {
        const stored = localStorage.getItem('contacts');
        return stored ? JSON.parse(stored) : [];
    }
}

// Initialize the app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new ContactManager();
});
