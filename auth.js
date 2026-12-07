// Demo sign-up / log-in for PitchPal. No server and no passwords:
// the profile lives only in this browser's localStorage.
(() => {
    'use strict';
    const PROFILE_KEY = 'pitchpal_profile';
    const SESSION_KEY = 'pitchpal_session';
    const $ = (sel) => document.querySelector(sel);

    function readProfile() {
        try { return JSON.parse(localStorage.getItem(PROFILE_KEY)); } catch (e) { return null; }
    }
    function fail(msg) { $('#form-error').textContent = msg; }

    const signup = $('#signup-form');
    if (signup) {
        signup.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = $('#name').value.trim();
            const email = $('#email').value.trim().toLowerCase();
            const role = $('#role').value;
            if (name.length < 2) return fail('Please enter your name.');
            if (!/^\S+@\S+\.\S+$/.test(email)) return fail('Please enter a valid email address.');
            try {
                localStorage.setItem(PROFILE_KEY, JSON.stringify({ name, email, role }));
                localStorage.setItem(SESSION_KEY, email);
            } catch (err) { return fail('Your browser blocked local storage, so the demo profile cannot be saved.'); }
            window.location.href = 'index.html';
        });
    }

    const login = $('#login-form');
    if (login) {
        login.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = $('#email').value.trim().toLowerCase();
            const profile = readProfile();
            if (!profile || profile.email !== email) return fail('No profile with that email on this device. Please sign up first.');
            try { localStorage.setItem(SESSION_KEY, email); } catch (err) { return fail('Could not start a session in this browser.'); }
            window.location.href = 'index.html';
        });
    }
})();