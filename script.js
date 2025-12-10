let contacts = [];
let editingId = null;

// Load contacts from database
async function loadContacts() {
    try {
        const response = await fetch('api.php?action=read');
        const data = await response.json();
        if (data.success) {
            contacts = data.contacts;
            displayContacts();
        }
    } catch (error) {
        console.error('Error loading contacts:', error);
        alert('Error loading contacts from database');
    }
}

// Initialize
loadContacts();

// Form submission
document.getElementById('contact-form').addEventListener('submit', async function(e) {
    e.preventDefault();

    const contact = {
        id: editingId || null,
        fullName: document.getElementById('fullName').value.trim(),
        phone: document.getElementById('phone').value.trim(),
        email: document.getElementById('email').value.trim(),
        address: document.getElementById('address').value.trim(),
        imageUrl: document.getElementById('imageUrl').value.trim(),
        notes: document.getElementById('notes').value.trim()
    };

    try {
        const action = editingId ? 'update' : 'create';
        const response = await fetch('api.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                action: action,
                contact: contact
            })
        });

        const data = await response.json();
        
        if (data.success) {
            editingId = null;
            document.getElementById('form-title').textContent = 'Add New Contact';
            document.querySelector('.btn-add').textContent = 'Add Contact';
            resetForm();
            await loadContacts();
            scrollToSection('contacts-section');
            alert(action === 'create' ? 'Contact added successfully!' : 'Contact updated successfully!');
        } else {
            alert('Error: ' + data.message);
        }
    } catch (error) {
        console.error('Error saving contact:', error);
        alert('Error saving contact to database');
    }
});

// Reset form
function resetForm() {
    document.getElementById('contact-form').reset();
    editingId = null;
    document.getElementById('form-title').textContent = 'Add New Contact';
    document.querySelector('.btn-add').textContent = 'Add Contact';
}

// Reset storage (delete all contacts)
async function resetStorage() {
    if (confirm('Are you sure you want to delete all contacts? This cannot be undone.')) {
        try {
            const response = await fetch('api.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    action: 'deleteAll'
                })
            });

            const data = await response.json();
            
            if (data.success) {
                contacts = [];
                displayContacts();
                alert('All contacts have been deleted.');
            } else {
                alert('Error: ' + data.message);
            }
        } catch (error) {
            console.error('Error deleting contacts:', error);
            alert('Error deleting contacts from database');
        }
    }
}

// Display contacts
function displayContacts(filter = '') {
    const contactsList = document.getElementById('contacts-list');
    const filterLower = filter.toLowerCase();

    const filteredContacts = contacts.filter(contact => 
        contact.fullName.toLowerCase().includes(filterLower) ||
        contact.phone.toLowerCase().includes(filterLower) ||
        contact.email.toLowerCase().includes(filterLower)
    );

    if (filteredContacts.length === 0) {
        contactsList.innerHTML = '<div class="no-contacts">No contacts found. Create your first contact!</div>';
        return;
    }

    contactsList.innerHTML = filteredContacts.map(contact => `
        <div class="contact-card">
            ${contact.imageUrl 
                ? `<img src="${contact.imageUrl}" alt="${contact.fullName}" class="contact-image" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                   <div class="contact-image-placeholder" style="display:none;">${contact.fullName.charAt(0).toUpperCase()}</div>`
                : `<div class="contact-image-placeholder">${contact.fullName.charAt(0).toUpperCase()}</div>`
            }
            <div class="contact-info">
                <div class="contact-name">${contact.fullName}</div>
                <div class="contact-detail">📞 ${contact.phone}</div>
                <div class="contact-detail">✉️ ${contact.email}</div>
                ${contact.address ? `<div class="contact-detail">📍 ${contact.address}</div>` : ''}
                ${contact.notes ? `<div class="contact-detail">📝 ${contact.notes}</div>` : ''}
                <div class="contact-actions">
                    <button class="btn-edit" onclick="editContact(${contact.id})">Edit</button>
                    <button class="btn-delete" onclick="deleteContact(${contact.id})">Delete</button>
                </div>
            </div>
        </div>
    `).join('');
}

// Edit contact
function editContact(id) {
    const contact = contacts.find(c => c.id == id);
    if (!contact) return;

    editingId = id;
    document.getElementById('fullName').value = contact.fullName;
    document.getElementById('phone').value = contact.phone;
    document.getElementById('email').value = contact.email;
    document.getElementById('address').value = contact.address || '';
    document.getElementById('imageUrl').value = contact.imageUrl || '';
    document.getElementById('notes').value = contact.notes || '';

    document.getElementById('form-title').textContent = 'Edit Contact';
    document.querySelector('.btn-add').textContent = 'Update Contact';

    scrollToSection('form-section');
}

// Delete contact
async function deleteContact(id) {
    if (confirm('Are you sure you want to delete this contact?')) {
        try {
            const response = await fetch('api.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    action: 'delete',
                    id: id
                })
            });

            const data = await response.json();
            
            if (data.success) {
                await loadContacts();
                alert('Contact deleted successfully!');
            } else {
                alert('Error: ' + data.message);
            }
        } catch (error) {
            console.error('Error deleting contact:', error);
            alert('Error deleting contact from database');
        }
    }
}

// Search functionality
document.getElementById('searchBar').addEventListener('input', function(e) {
    displayContacts(e.target.value);
});

// Smooth scroll
function scrollToSection(sectionId) {
    document.getElementById(sectionId).scrollIntoView({ behavior: 'smooth' });
}

// Back to top button
window.addEventListener('scroll', function() {
    const backToTop = document.getElementById('backToTop');
    if (window.scrollY > 300) {
        backToTop.style.display = 'flex';
    } else {
        backToTop.style.display = 'none';
    }
});