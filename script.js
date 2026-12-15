document.addEventListener('DOMContentLoaded', () => {

  const header = document.querySelector('header');
  const themeToggle = document.getElementById('theme-toggle');
  const aboutSection = document.querySelector('#about');
  const firstInstructor = document.querySelector('.instructors');
  const navLinks = document.querySelectorAll('nav ul li a');
  const instructorCards = document.querySelectorAll('.instructors');
  const signUpCards = document.querySelectorAll('.cards.sign.up');
  const navUl = document.querySelector('nav ul');
  const navParent = navUl?.parentElement;
  const navListChildren = navUl?.children;
  const aboutHeading = document.querySelector('#about h2');
  const aboutSectionViaClosest = aboutHeading?.closest('section');
  const aboutNextSibling = aboutSection?.nextElementSibling;

  console.log('Nav parent:', navParent);
  console.log('Nav list children count:', navListChildren?.length);
  console.log('About section closest id:', aboutSectionViaClosest?.id);
  console.log('Next sibling after about:', aboutNextSibling?.id);

  //Theme toggle
  const currentTheme = localStorage.getItem('theme') || 'light';

  if (currentTheme === 'dark') {
    document.body.classList.add('dark-theme');
    if (themeToggle) themeToggle.textContent = '☀️ Light Mode';
  }
  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      document.body.classList.toggle('dark-theme');
      const isDark = document.body.classList.contains('dark-theme');
      themeToggle.textContent = isDark ? '☀️ Light Mode' : '🌙 Dark Mode';
      localStorage.setItem('theme', isDark ? 'dark' : 'light');
    });
  }

  //Instrument search
  const instrumentContainer = document.querySelector('.instruments');
  const searchBar = document.getElementById('search-bar');

  if (instrumentContainer && searchBar) {
    searchBar.addEventListener('input', (e) => {
      const searchTerm = e.target.value.toLowerCase();
      const cards = instrumentContainer.querySelectorAll('.instrument');

      cards.forEach(card => {
        const title = card.querySelector('h3')?.textContent.toLowerCase() || '';
        const desc = card.querySelector('p')?.textContent.toLowerCase() || '';
        if (title.includes(searchTerm) || desc.includes(searchTerm)) {
          card.style.display = 'inline-block';
        } else {
          card.style.display = 'none';
        }
      });
    });
  }

  //Cart 
  const cartCount = document.getElementById('cart-count');
  const cartTotal = document.getElementById('cart-total');
  const cartItems = document.getElementById('cart-items');
  let cart = JSON.parse(localStorage.getItem('cart')) || [];
  function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
  }
  function render() {
    const count = cart.reduce((sum, i) => sum + i.qty, 0);
    const total = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
    if (cartCount) cartCount.textContent = count;
    if (cartTotal) cartTotal.textContent = `Total: ${total} EGP`;
    if (!cartItems) return;
    cartItems.innerHTML = '';
    if (cart.length === 0) {
      cartItems.innerHTML = '<p>Your cart is empty.</p>';
      return;
    }
    cart.forEach((item) => {
      const row = document.createElement('div');
      row.className = 'cart-row';
      row.innerHTML = `
        <span>${item.name} × ${item.qty}</span>
        <span>${item.price * item.qty} EGP</span>
        <button class="remove-item" data-name="${item.name}">Remove</button>
      `;
      cartItems.appendChild(row);
    });
  }
  if (instrumentContainer) {
    instrumentContainer.addEventListener('click', (e) => {
      // Add to cart
      if (e.target.classList.contains('add-to-cart')) {
        const name = e.target.dataset.name;
        const price = Number(e.target.dataset.price);
        console.log('Add clicked:', { name, price });
        const existing = cart.find((i) => i.name === name);
        if (existing) {
          existing.qty++;
        } else {
          cart.push({ name, price, qty: 1 });
        }
        saveCart();
        render();
        const btn = e.target;
        const originalText = btn.textContent;
        const originalBg = btn.style.backgroundColor;
        btn.textContent = 'Added';
        btn.style.backgroundColor = 'var(--green)';
        btn.style.color = 'white';
        btn.disabled = true;
        setTimeout(() => {
          btn.textContent = originalText;
          btn.style.backgroundColor = originalBg;
          btn.style.color = '';
          btn.disabled = false;
        }, 1000);
        return;
      }

      // Remove from cart
      if (e.target.classList.contains('remove-item')) {
        const name = e.target.dataset.name;
        const item = cart.find((i) => i.name === name);
        if (!item) return;

        item.qty--;
        if (item.qty <= 0) {
          cart = cart.filter((i) => i.name !== name);
        }
        saveCart();
        render();
        return;
      }
    });
  }
  if (cartItems) {
    cartItems.addEventListener('click', (e) => {
      if (e.target.classList.contains('remove-item')) {
        const name = e.target.dataset.name;
        const item = cart.find((i) => i.name === name);
        if (!item) return;

        item.qty--;
        if (item.qty <= 0) {
          cart = cart.filter((i) => i.name !== name);
        }
        saveCart();
        render();
      }
    });
  }

  render();
//adding or removing from lists
const itemTemplate = document.createElement('template');
itemTemplate.innerHTML = `
  <li>
    <span class="item-text"></span>
    <button class="remove-list-item" type="button" aria-label="Remove item">✕</button>
  </li>
`;

function createListItem(text) {
  const fragment = document.createDocumentFragment();
  const clone = itemTemplate.content.cloneNode(true);
  clone.querySelector('.item-text').textContent = text;
  fragment.append(clone)
  return fragment;
}

function setupEditableList(listId, inputId, addBtnId, label) {
  const list = document.getElementById(listId);
  const input = document.getElementById(inputId);
  const addBtn = document.getElementById(addBtnId);
  if (!list || !input || !addBtn) return;

  function addItem() {
    const text = input.value.trim();
    if (!text) return;

    const exists = Array.from(list.children).some(
      (li) => li.querySelector('.item-text')?.textContent.toLowerCase() === text.toLowerCase()
    );
    if (exists) {
      input.value = '';
      return;
    }

    list.prepend(createListItem(text));
    input.value = '';
    input.focus();
  }

  addBtn.addEventListener('click', addItem);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addItem();
    }
  });

  list.addEventListener('click', (e) => {
    if (e.target.classList.contains('remove-list-item')) {
      const li = e.target.closest('li');
      if (li) li.remove();
    }
  });
  const existingItems = list.querySelectorAll('li');
  const fragment = document.createDocumentFragment();
  existingItems.forEach((li) => {
    if (li.querySelector('.remove-list-item')) return;
    const span = document.createElement('span');
    span.className = 'item-text';
    span.textContent = li.textContent.trim();
    li.textContent = '';
    const btn = document.createElement('button');
    btn.className = 'remove-list-item';
    btn.type = 'button';
    btn.setAttribute('aria-label', 'Remove item');
    btn.textContent = '✕';
    li.append(span, btn);
    fragment.append(li);
  });
  list.append(fragment);
}

setupEditableList('instruments-list', 'new-instrument', 'add-instrument', 'Instrument');
setupEditableList('genres-list', 'new-genre', 'add-genre', 'Genre');

//form validation
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function getFormMessageBox(form) {
    let box = form.querySelector('.form-message');
    if (!box) {
      box = document.createElement('div');
      box.className = 'form-message';
      box.setAttribute('role', 'alert');
      form.appendChild(box);
    }
    return box;
  }

  function showFormMessage(form, messages, isSuccess) {
    const box = getFormMessageBox(form);
    box.innerHTML = '';
    box.classList.toggle('success', !!isSuccess);
    box.classList.toggle('error', !isSuccess);

    if (typeof messages === 'string') {
      box.textContent = messages;
    } else if (Array.isArray(messages)) {
      const ul = document.createElement('ul');
      messages.forEach((msg) => {
        const li = document.createElement('li');
        li.textContent = msg;
        ul.appendChild(li);
      });
      box.appendChild(ul);
    }
  }

  function clearFormMessage(form) {
    const box = form.querySelector('.form-message');
    if (box) {
      box.innerHTML = '';
      box.classList.remove('success', 'error');
    }
  }

  // Validate a sign-up form (student or instructor)
  function validateSignUpForm(form) {
    const errors = [];
    const formData = new FormData(form);

    // Helper: get a required text field
    const getText = (name) => (formData.get(name) || '').toString().trim();

    // Full name
    const name = getText('name');
    if (!name) errors.push('Full Name is required.');

    // Phone
    const phone = getText('phone');
    if (!phone) errors.push('Phone Number is required.');

    // Email
    const email = getText('email');
    if (!email) {
      errors.push('Email is required.');
    } else if (!EMAIL_REGEX.test(email)) {
      errors.push('Please enter a valid email address (e.g., name@example.com).');
    }

    // Password
    const password = getText('password');
    if (!password) errors.push('Password is required.');

    // Age (student form)
    if (form.querySelector('#age')) {
      const age = getText('age');
      if (!age) {
        errors.push('Age is required.');
      } else if (isNaN(Number(age)) || Number(age) <= 0 || Number(age) > 120) {
        errors.push('Please enter a valid age.');
      }
    }

    // Role
    const role = formData.get('role');
    if (form.querySelector('input[name="role"]') && !role) {
      errors.push('Please select your level (Beginner, Intermediate, or Professional).');
    }

    // Experience
    const experience = formData.get('experience');
    if (form.querySelector('input[name="experience"]') && !experience) {
      errors.push('Please select your teaching experience level.');
    }

    // Instruments checkboxes
    if (form.querySelector('input[name="instruments[]"]')) {
      const instruments = formData.getAll('instruments[]');
      if (instruments.length === 0) {
        errors.push('Please select at least one instrument you teach.');
      }
    }

    // Instrument of interest
    const instrumentSelect = form.querySelector('#instrument');
    if (instrumentSelect) {
      const instrument = formData.get('instrument');
      if (!instrument) errors.push('Please select an instrument of interest.');
    }

    // Genre select (both forms)
    const genreSelect = form.querySelector('#genre');
    if (genreSelect) {
      const genre = formData.get('genre');
      if (!genre) errors.push('Please select a genre.');
    }

    // Start date (instructor form)
    if (form.querySelector('#start-date')) {
      const startDate = getText('start-date');
      if (!startDate) {
        errors.push('Please select your earliest start date.');
      } else if (isNaN(Date.parse(startDate))) {
        errors.push('Please enter a valid start date.');
      }
    }

    // Hire reason (instructor form textarea)
    if (form.querySelector('#hire-reason')) {
      const reason = getText('hire-reason');
      if (!reason) {
        errors.push('Please tell us why we should hire you.');
      } else if (reason.length < 20) {
        errors.push('Please write at least 20 characters in the "Why should we hire you?" field.');
      }
    }

    return errors;
  }

  // Validate the contact/email form
  function validateEmailForm(form) {
    const errors = [];
    const formData = new FormData(form);

    const email = (formData.get('email') || '').toString().trim();
    if (!email) {
      errors.push('Email is required.');
    } else if (!EMAIL_REGEX.test(email)) {
      errors.push('Please enter a valid email address (e.g., name@example.com).');
    }

    const message = (formData.get('message') || '').toString().trim();
    if (!message) {
      errors.push('Message is required.');
    } else if (message.length < 5) {
      errors.push('Please write a slightly longer message (at least 5 characters).');
    }

    return errors;
  }

  function attachFormValidation(form, validator, successMessage) {
    form.setAttribute('novalidate', 'novalidate');

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      clearFormMessage(form);

      // Run validation using FormData inside the validator
      const errors = validator(form);

      if (errors.length > 0) {
        showFormMessage(form, errors, false);
        const firstErrorField = form.querySelector('input:invalid, select:invalid, textarea:invalid');
        if (firstErrorField) firstErrorField.focus();
        return;
      }

      // Success
      showFormMessage(form, successMessage, true);
      form.reset();
    });

    // Clear messages when the user edits anything
    form.addEventListener('input', () => clearFormMessage(form));
    form.addEventListener('change', () => clearFormMessage(form));
  }

  const studentForm = document.querySelector('#sign-up form[action="submit_form.php"]');
  if (studentForm) {
    attachFormValidation(
      studentForm,
      validateSignUpForm,
      'Your student application was submitted successfully! We will contact you soon.'
    );
  }

  const instructorForm = document.querySelector('#sign-up form[action="application"]');
  if (instructorForm) {
    attachFormValidation(
      instructorForm,
      validateSignUpForm,
      'Your instructor application was submitted successfully! We will review it and get back to you.'
    );
  }

  const emailForms = document.querySelectorAll('form.email-form');
  emailForms.forEach((form) => {
    attachFormValidation(
      form,
      validateEmailForm,
      'Your message has been sent! We will reply as soon as possible.'
    );
  });
});