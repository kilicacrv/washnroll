
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm'
import { GOOGLE_REVIEWS } from './reviews-data.js?v=4'

const supabaseUrl = 'https://fwdlzijqvcalwmibkdsk.supabase.co'
const supabaseKey = 'sb_publishable_ATWyF8mF33kenQoVQvnejA_kQFfAveW'
let supabase;

try {
  supabase = createClient(supabaseUrl, supabaseKey)
} catch (e) {
  console.error("Supabase not configured correctly yet.");
}

document.addEventListener('DOMContentLoaded', () => {

  // ==========================================
  // 1. Sticky Header Scroll Effect
  // ==========================================
  const header = document.getElementById('main-header');
  
  const handleScroll = () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };
  
  window.addEventListener('scroll', handleScroll);
  handleScroll(); // Init on page load


  // ==========================================
  // 2. Mobile Menu Toggle
  // ==========================================
  const menuToggle = document.getElementById('menu-toggle');
  const mobileNavMenu = document.getElementById('mobile-nav-menu');
  const mobileLinks = document.querySelectorAll('.mobile-link');

  const toggleMenu = () => {
    menuToggle.classList.toggle('open');
    mobileNavMenu.classList.toggle('open');
  };

  const closeMenu = () => {
    menuToggle.classList.remove('open');
    mobileNavMenu.classList.remove('open');
  };

  menuToggle.addEventListener('click', toggleMenu);
  
  mobileLinks.forEach(link => {
    link.addEventListener('click', closeMenu);
  });


  // ==========================================
  // 3. Dynamic Pricing Toggles (Sedan | Mid SUV | Lrg SUV)
  // ==========================================
  const tabButtons = document.querySelectorAll('.tab-btn');
  
  // Price Database
  const pricingData = {
    sedan: {
      essential: '319',
      premium: '449',
      elite: '749',
      maintenance: '399',
      exterior_detail: '249',
      interior_detail: '279',
      full_detail: '399'
    },
    midsuv: {
      essential: '369',
      premium: '549',
      elite: '849',
      maintenance: '499',
      exterior_detail: '299',
      interior_detail: '329',
      full_detail: '499'
    },
    lrgsuv: {
      essential: '419',
      premium: '649',
      elite: '949',
      maintenance: '599',
      exterior_detail: '349',
      interior_detail: '379',
      full_detail: '599'
    }
  };

  // Human-readable labels for WhatsApp CTA text
  const vehicleLabels = {
    sedan: 'Sedan',
    midsuv: 'Mid-Size SUV',
    lrgsuv: 'Large SUV'
  };

  let currentVehicleType = 'sedan';

  const updatePricing = (vehicleType) => {
    currentVehicleType = vehicleType;
    const selectedPrices = pricingData[vehicleType];
    const vehicleLabel = vehicleLabels[vehicleType];
    
    // 1. Update all price value text nodes (Desktop table & Mobile cards)
    const priceElements = document.querySelectorAll('.price-val');
    priceElements.forEach(elem => {
      const plan = elem.getAttribute('data-plan');
      if (selectedPrices[plan]) {
        elem.textContent = selectedPrices[plan];
      }
    });
  };

  tabButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      const activeTab = e.currentTarget;
      const vehicleType = activeTab.getAttribute('data-vehicle');

      // Update active state for all tabs
      tabButtons.forEach(button => {
        if (button.getAttribute('data-vehicle') === vehicleType) {
          button.classList.add('active');
          button.setAttribute('aria-selected', 'true');
        } else {
          button.classList.remove('active');
          button.setAttribute('aria-selected', 'false');
        }
      });

      // Update prices and links
      updatePricing(vehicleType);
    });
  });

  // Initial pricing update on load (Sedan selected by default)
  updatePricing('sedan');


  // ==========================================
  // 4. Scroll Spy: Active Link Highlighting
  // ==========================================
  const sections = document.querySelectorAll('section');
  const navLinks = document.querySelectorAll('.nav-link');

  const scrollSpy = () => {
    let currentId = 'home';
    
    // Find active section
    sections.forEach(section => {
      const sectionTop = section.offsetTop - 120; // accounting for sticky header height
      const sectionHeight = section.clientHeight;
      if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
        currentId = section.getAttribute('id');
      }
    });

    // Highlight corresponding navigation links
    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${currentId}`) {
        link.classList.add('active');
      }
    });
  };

  window.addEventListener('scroll', scrollSpy);
  scrollSpy(); // init


  // ==========================================
  // 5. Checkout & Add-ons Modal Logic
  // ==========================================
  let currentPlanBasePrice = 0;
  let currentPlanName = '';
  let currentPlanId = '';
  let selectedAddons = [];

  const checkoutBtns = document.querySelectorAll('.checkout-btn');
  const modal = document.getElementById('checkout-modal');
  
  if (modal) {
    const closeBtn = document.getElementById('close-modal-btn');
    const addonsContainer = document.getElementById('modal-addons-container');
    const modalVehicleDisplay = document.getElementById('modal-vehicle-display');
    const modalPlanName = document.getElementById('modal-plan-name');
    const modalPlanPrice = document.getElementById('modal-plan-price');
    const modalBaseTotal = document.getElementById('modal-base-total');
    const modalAddonsTotal = document.getElementById('modal-addons-total');
    const modalVatTotal = document.getElementById('modal-vat-total');
    const modalGrandTotal = document.getElementById('modal-grand-total');
    const modalTotalsContainer = document.getElementById('modal-totals-container');
    
    // Wizard Steps
    let currentStep = 1;
    const step1 = document.getElementById('wizard-step-1');
    const step2 = document.getElementById('wizard-step-2');
    const step3 = document.getElementById('wizard-step-3');
    
    const backBtn = document.getElementById('wizard-back-btn');
    const nextBtn = document.getElementById('wizard-next-btn');
    const confirmBtn = document.getElementById('confirm-booking-btn');
    const confirmBtnDefaultHtml = confirmBtn ? confirmBtn.innerHTML : 'Pay Securely';

    const stepInd1 = document.getElementById('step-ind-1');
    const stepInd2 = document.getElementById('step-ind-2');
    const stepInd3 = document.getElementById('step-ind-3');
    const stepLines = document.querySelectorAll('.step-line');
    const wizardTitle = document.getElementById('wizard-title');
    const wizardSubtitle = document.getElementById('wizard-subtitle');

    // Availability / Same-Day WhatsApp Popup Elements
    const availabilityModal = document.getElementById('availability-popup-modal');
    const closeAvailabilityBtn = document.getElementById('close-availability-popup-btn');
    const continueNextDayBtn = document.getElementById('continue-nextday-btn');
    const openAvailabilityBtn = document.getElementById('open-availability-popup-btn');
    const availabilityWaLink = document.getElementById('availability-wa-link');
    const availabilityPlanPill = document.getElementById('availability-plan-pill');

    // Wizard Data
    let selectedDate = '';
    let selectedTime = '';
    let hasShownAvailabilityPopup = false;

    const getLocalDateString = (daysOffset = 0) => {
      const date = new Date();
      date.setDate(date.getDate() + daysOffset);
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };

    const getMinBookingDate = () => getLocalDateString(1);

    const openAvailabilityPopup = () => {
      if (!availabilityModal) return;
      const vehicleLabel = vehicleLabels[currentVehicleType] || 'Vehicle';

      if (availabilityPlanPill) {
        if (currentPlanName) {
          availabilityPlanPill.textContent = `${currentPlanName} · ${vehicleLabel}`;
          availabilityPlanPill.style.display = 'inline-flex';
        } else {
          availabilityPlanPill.style.display = 'none';
        }
      }

      if (availabilityWaLink) {
        const waText = currentPlanName
          ? `Hi Wash N Roll! I would like to check same-day / live availability for ${currentPlanName} (${vehicleLabel}). (ref GADS)`
          : `Hi Wash N Roll! I would like to check same-day / live booking availability. (ref GADS)`;
        availabilityWaLink.href = `https://wa.me/971568300248?text=${encodeURIComponent(waText)}`;
      }

      availabilityModal.classList.add('active');
    };

    const closeAvailabilityPopup = () => {
      if (!availabilityModal) return;
      availabilityModal.classList.remove('active');
    };

    if (openAvailabilityBtn) {
      openAvailabilityBtn.addEventListener('click', openAvailabilityPopup);
    }
    if (closeAvailabilityBtn) {
      closeAvailabilityBtn.addEventListener('click', closeAvailabilityPopup);
    }
    if (continueNextDayBtn) {
      continueNextDayBtn.addEventListener('click', closeAvailabilityPopup);
    }
    if (availabilityModal) {
      availabilityModal.addEventListener('click', (e) => {
        if (e.target === availabilityModal) closeAvailabilityPopup();
      });
    }

    // Set earliest online booking date to tomorrow (next day)
    const dateInput = document.getElementById('booking-date');
    if (dateInput) {
      dateInput.min = getMinBookingDate();

      // Listen for date changes to enforce next-day minimum and check availability
      dateInput.addEventListener('change', async (e) => {
        const pickedDate = e.target.value;
        const minDate = getMinBookingDate();
        dateInput.min = minDate;

        if (pickedDate && pickedDate < minDate) {
          dateInput.value = '';
          selectedDate = '';
          selectedTime = '';
          timeSlotBtns.forEach(btn => {
            btn.disabled = false;
            btn.classList.remove('active');
          });
          openAvailabilityPopup();
          return;
        }

        selectedDate = pickedDate;
        await checkAvailability(selectedDate);
      });
    }

    const checkAvailability = async (dateStr) => {
      if (!dateStr || !supabase) return;

      // Reset all buttons to enabled initially
      timeSlotBtns.forEach(btn => {
        btn.disabled = false;
        btn.classList.remove('active');
        // Clear selected time if it gets disabled
        selectedTime = '';
      });

      try {
        // Fetch bookings for the selected date that are not cancelled
        const { data: bookings, error } = await supabase
          .from('bookings')
          .select('selected_time')
          .eq('selected_date', dateStr)
          .neq('status', 'cancelled');

        if (error) {
          console.error("Error fetching availability:", error);
          return;
        }

        const bookedTimes = bookings.map(b => b.selected_time);

        // Disable buttons that match booked times
        timeSlotBtns.forEach(btn => {
          if (bookedTimes.includes(btn.getAttribute('data-time'))) {
            btn.disabled = true;
          }
        });

      } catch (err) {
        console.error("Failed to check availability", err);
      }
    };

    const timeSlotBtns = document.querySelectorAll('.time-slot-btn');
    timeSlotBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        if (e.target.disabled) return;
        timeSlotBtns.forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        selectedTime = e.target.getAttribute('data-time');
      });
    });

    const updateWizardUI = () => {
      // Hide all steps
      step1.style.display = 'none';
      step2.style.display = 'none';
      step3.style.display = 'none';
      
      // Update Indicators
      stepInd1.className = 'step-indicator' + (currentStep >= 1 ? ' active' : '') + (currentStep > 1 ? ' completed' : '');
      stepInd2.className = 'step-indicator' + (currentStep >= 2 ? ' active' : '') + (currentStep > 2 ? ' completed' : '');
      stepInd3.className = 'step-indicator' + (currentStep >= 3 ? ' active' : '');
      
      if (stepLines.length > 1) {
        stepLines[0].className = 'step-line' + (currentStep > 1 ? ' active' : '');
        stepLines[1].className = 'step-line' + (currentStep > 2 ? ' active' : '');
      }

      if (currentStep === 1) {
        step1.style.display = 'block';
        backBtn.style.display = 'none';
        nextBtn.style.display = 'block';
        nextBtn.textContent = 'Next: Choose Time & Date';
        confirmBtn.style.display = 'none';
        modalTotalsContainer.style.display = 'flex';
        if (wizardTitle) wizardTitle.textContent = 'Customize Your Plan';
        if (wizardSubtitle) {
          wizardSubtitle.innerHTML = `Select any optional add-ons for your <span id="modal-vehicle-display" style="font-weight: bold; color: var(--navy);">${vehicleLabels[currentVehicleType]}</span>.`;
        }
      } else if (currentStep === 2) {
        step2.style.display = 'block';
        backBtn.style.display = 'block';
        nextBtn.style.display = 'block';
        nextBtn.textContent = 'Next: Service Address';
        confirmBtn.style.display = 'none';
        modalTotalsContainer.style.display = 'none';
        if (wizardTitle) wizardTitle.textContent = 'Choose Date & Time';
        if (wizardSubtitle) {
          wizardSubtitle.textContent = 'Earliest online booking is next day · Working hours 8:00 AM – 5:00 PM.';
        }
      } else if (currentStep === 3) {
        step3.style.display = 'block';
        backBtn.style.display = 'block';
        nextBtn.style.display = 'none';
        confirmBtn.style.display = 'flex';
        modalTotalsContainer.style.display = 'none';
        if (wizardTitle) wizardTitle.textContent = 'Your Details & Location';
        if (wizardSubtitle) {
          wizardSubtitle.textContent = 'Enter your contact info and service address in the UAE.';
        }
      }
    };

    nextBtn.addEventListener('click', () => {
      if (currentStep === 1) {
        currentStep = 2;
        if (dateInput) dateInput.min = getMinBookingDate();
        updateWizardUI();
        if (!hasShownAvailabilityPopup) {
          hasShownAvailabilityPopup = true;
          openAvailabilityPopup();
        }
      } else if (currentStep === 2) {
        selectedDate = dateInput.value;
        const minDate = getMinBookingDate();
        if (!selectedDate) {
          alert('Please select a date (tomorrow or later).');
          return;
        }
        if (selectedDate < minDate) {
          dateInput.value = '';
          selectedDate = '';
          openAvailabilityPopup();
          return;
        }
        if (!selectedTime) {
          alert('Please select a time slot between 8:00 AM and 5:00 PM.');
          return;
        }
        currentStep = 3;
        updateWizardUI();
      }
    });

    backBtn.addEventListener('click', () => {
      if (currentStep > 1) {
        currentStep--;
        updateWizardUI();
      }
    });

    // Parse add-ons from the DOM
    const availableAddons = [];
    document.querySelectorAll('.addon-item').forEach(item => {
      const nameElem = item.querySelector('.addon-name');
      const priceElem = item.querySelector('.addon-price');
      if (nameElem && priceElem) {
        const name = nameElem.textContent.trim();
        const price = parseInt(priceElem.textContent.replace(/[^0-9]/g, ''), 10);
        availableAddons.push({ name, price });
      }
    });

    const renderAddons = () => {
      addonsContainer.innerHTML = '';
      availableAddons.forEach((addon, index) => {
        const label = document.createElement('label');
        label.className = 'addon-checkbox-item';
        label.innerHTML = `
          <input type="checkbox" data-index="${index}" value="${addon.price}">
          <div class="addon-details">
            <span class="name">${addon.name}</span>
            <span class="price">AED ${addon.price}</span>
          </div>
        `;
        
        const checkbox = label.querySelector('input');
        checkbox.addEventListener('change', () => {
          if (checkbox.checked) {
            selectedAddons.push(addon);
          } else {
            selectedAddons = selectedAddons.filter(a => a.name !== addon.name);
          }
          updateTotals();
        });
        
        addonsContainer.appendChild(label);
      });
    };

    const updateTotals = () => {
      const addonsSum = selectedAddons.reduce((sum, item) => sum + item.price, 0);
      const subtotal = currentPlanBasePrice + addonsSum;
      const vat = subtotal * 0.05;
      const grandSum = subtotal + vat;

      modalBaseTotal.textContent = `AED ${currentPlanBasePrice}`;
      modalAddonsTotal.textContent = `AED ${addonsSum}`;
      modalVatTotal.textContent = `AED ${vat.toFixed(2)}`;
      modalGrandTotal.textContent = `AED ${grandSum.toFixed(2)}`;
    };

    const openModal = (planId, planName) => {
      currentPlanId = planId;
      currentPlanName = planName;
      currentPlanBasePrice = parseInt(pricingData[currentVehicleType][planId], 10);
      
      // Reset State
      selectedAddons = [];
      currentStep = 1;
      selectedDate = '';
      selectedTime = '';
      hasShownAvailabilityPopup = false;
      closeAvailabilityPopup();
      if (confirmBtn) {
        confirmBtn.innerHTML = confirmBtnDefaultHtml;
        confirmBtn.disabled = false;
      }
      if (dateInput) {
        dateInput.min = getMinBookingDate();
        dateInput.value = '';
      }
      timeSlotBtns.forEach(b => {
        b.disabled = false;
        b.classList.remove('active');
      });
      document.getElementById('booking-name').value = '';
      document.getElementById('booking-phone').value = '';
      document.getElementById('booking-emirate').value = '';
      document.getElementById('booking-address').value = '';
      
      modalVehicleDisplay.textContent = vehicleLabels[currentVehicleType];
      modalPlanName.textContent = planName;
      modalPlanPrice.textContent = `AED ${currentPlanBasePrice}`;
      
      renderAddons();
      updateTotals();
      updateWizardUI();
      
      modal.classList.add('active');
      // Mobile-safe body scroll lock: prevents page jump on iOS/Android
      const scrollY = window.scrollY;
      document.body.style.position = 'fixed';
      document.body.style.top = `-${scrollY}px`;
      document.body.style.left = '0';
      document.body.style.right = '0';
      document.body.style.overflow = 'hidden';
    };

    const closeModal = () => {
      modal.classList.remove('active');
      // Restore scroll position after unlocking body
      const scrollY = document.body.style.top;
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.left = '';
      document.body.style.right = '';
      document.body.style.overflow = '';
      window.scrollTo(0, parseInt(scrollY || '0') * -1);
    };

    checkoutBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const planId = btn.getAttribute('data-plan-id');
        const planName = btn.getAttribute('data-plan-name');
        openModal(planId, planName);
      });
    });

    closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (availabilityModal && availabilityModal.classList.contains('active')) {
        closeAvailabilityPopup();
      } else if (modal.classList.contains('active')) {
        closeModal();
      }
    });

    confirmBtn.addEventListener('click', async () => {
      if (confirmBtn.disabled) return;

      const name = document.getElementById('booking-name').value.trim();
      const phone = document.getElementById('booking-phone').value.trim();
      const emirate = document.getElementById('booking-emirate').value;
      const address = document.getElementById('booking-address').value;
      
      if (!name || !phone || !emirate || !address.trim()) {
        alert('Please fill out your name, phone number, and detailed address.');
        return;
      }

      confirmBtn.disabled = true;
      confirmBtn.textContent = 'Submitting Booking...';

      const addonsSum = selectedAddons.reduce((sum, item) => sum + item.price, 0);
      const subtotal = currentPlanBasePrice + addonsSum;
      const vat = subtotal * 0.05;
      const grandSum = Number((subtotal + vat).toFixed(2));
      const vehicleSize = vehicleLabels[currentVehicleType];
      const serviceName = currentPlanName;
      
      // 1. Save to Supabase (if configured)
      let bookingId = null;
      if (supabase) {
        try {
          const { data, error } = await supabase.from('bookings').insert([{
            plan_name: serviceName,
            vehicle_type: vehicleSize,
            addons: selectedAddons.map(a => a.name),
            grand_total: Math.round(grandSum),
            selected_date: selectedDate,
            selected_time: selectedTime,
            customer_name: name,
            phone_number: phone,
            emirate: emirate,
            address: address.trim(),
            status: 'pending',
            payment_status: 'unpaid'
          }]).select();
          
          if (error) throw error;
          bookingId = data[0].id;
          console.log("Booking saved to database!");

          // Fire GTM booking_submitted event only after booking is successfully submitted (once per booking)
          window.dataLayer = window.dataLayer || [];
          window.dataLayer.push({
            event: 'booking_submitted',
            vehicle_size: vehicleSize,
            service: serviceName
          });
        } catch (e) {
          console.error("Error adding document: ", e);
          alert("Sistemde bir hata oluştu: Veritabanına bağlanılamadı (" + (e.message || "Bilinmeyen Hata") + "). Lütfen yöneticinizle iletişime geçin.");
          confirmBtn.innerHTML = confirmBtnDefaultHtml;
          confirmBtn.disabled = false;
          return; // Stop execution, do not redirect to Stripe
        }
      }

      // 2. Redirect to Stripe Checkout
      confirmBtn.textContent = 'Redirecting to Payment...';

      try {
        const isSubscription = ['essential', 'premium', 'elite'].includes(currentPlanId);
        
        const response = await fetch('/api/checkout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            plan_name: serviceName,
            grand_total: grandSum,
            booking_id: bookingId || 'manual-booking',
            customer_name: name,
            vehicle_type: vehicleSize,
            is_subscription: isSubscription
          })
        });

        const result = await response.json();
        if (result.url) {
          window.location.href = result.url;
        } else {
          alert('Could not initiate payment. Please contact us via WhatsApp.');
          confirmBtn.innerHTML = confirmBtnDefaultHtml;
          confirmBtn.disabled = false;
          closeModal();
        }
      } catch (err) {
        console.error('Checkout error:', err);
        alert('Could not initiate payment. Please contact us via WhatsApp.');
        confirmBtn.innerHTML = confirmBtnDefaultHtml;
        confirmBtn.disabled = false;
        closeModal();
      }
    });
  }

  // ==========================================
  // 6. Google Reviews Section (All 38 Reviews)
  // ==========================================
  const reviewsGrid = document.getElementById('reviews-grid');
  const reviewsFilters = document.getElementById('reviews-filters');
  const reviewsShowingText = document.getElementById('reviews-showing-text');
  const loadMoreBtn = document.getElementById('reviews-load-more-btn');
  const showAllBtn = document.getElementById('reviews-show-all-btn');
  const collapseBtn = document.getElementById('reviews-collapse-btn');

  if (reviewsGrid && Array.isArray(GOOGLE_REVIEWS)) {
    const avatarColors = ['#002855', '#00A9E0', '#E3000F', '#0F766E', '#7C3AED', '#B45309', '#1D4ED8', '#BE123C'];
    const getInitialBatchSize = () => (window.innerWidth <= 640 ? 4 : 6);
    const LOAD_MORE_STEP = 12;

    let activeFilter = 'all';
    let visibleCount = getInitialBatchSize();

    const escapeHtml = (str) =>
      String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');

    const getInitials = (name) => {
      const parts = name.trim().split(/\s+/).filter(Boolean);
      if (parts.length === 0) return 'G';
      if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    };

    const getFilteredReviews = () => {
      if (activeFilter === 'written') {
        return GOOGLE_REVIEWS.filter(r => r.text && r.text.trim().length > 0);
      }
      if (activeFilter === 'local-guide') {
        return GOOGLE_REVIEWS.filter(r => r.isLocalGuide);
      }
      return GOOGLE_REVIEWS;
    };

    // Update filter button counts dynamically so they always match the dataset
    if (reviewsFilters) {
      const allCount = GOOGLE_REVIEWS.length;
      const writtenCount = GOOGLE_REVIEWS.filter(r => r.text && r.text.trim().length > 0).length;
      const guideCount = GOOGLE_REVIEWS.filter(r => r.isLocalGuide).length;

      const allBtn = reviewsFilters.querySelector('[data-filter="all"]');
      const writtenBtn = reviewsFilters.querySelector('[data-filter="written"]');
      const guideBtn = reviewsFilters.querySelector('[data-filter="local-guide"]');

      if (allBtn) allBtn.textContent = `All Reviews (${allCount})`;
      if (writtenBtn) writtenBtn.textContent = `Written Reviews (${writtenCount})`;
      if (guideBtn) guideBtn.textContent = `Local Guides (${guideCount})`;
    }

    const googleGIconSvg = `
      <svg class="review-google-badge" viewBox="0 0 24 24" aria-label="Verified on Google" role="img">
        <path fill="#4285F4" d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/>
        <path fill="#34A853" d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z"/>
        <path fill="#FBBC05" d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 000 10.76l3.98-3.09z"/>
        <path fill="#EA4335" d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/>
      </svg>
    `;

    const createReviewCard = (review, idx) => {
      const card = document.createElement('article');
      card.className = 'review-card';

      const color = avatarColors[(review.id - 1) % avatarColors.length];
      const initials = escapeHtml(getInitials(review.author));
      const author = escapeHtml(review.author);
      const subtitle = escapeHtml(review.subtitle || 'Google Reviewer');
      const dateText = escapeHtml(review.date || '');
      const starsHtml = '★'.repeat(review.stars || 5);
      const rawText = (review.text || '').trim();
      const isLongText = rawText.length > 195;

      const textHtml = rawText
        ? `<p class="review-text${isLongText ? ' is-clamped' : ''}">${escapeHtml(rawText).replace(/\n+/g, '<br>')}</p>
           ${isLongText ? '<button type="button" class="review-read-more-btn" aria-expanded="false">Read more</button>' : ''}`
        : `<p class="review-text review-rating-only">Rated 5 out of 5 stars on Google.</p>`;

      const tagsHtml = review.tags && review.tags.length
        ? `<div class="review-tags">${review.tags.map(t => `<span class="review-tag">${escapeHtml(t)}</span>`).join('')}</div>`
        : '';

      card.innerHTML = `
        <div class="review-card-header">
          <div class="review-author-wrap">
            <div class="review-avatar" style="background-color: ${color};">${initials}</div>
            <div class="review-author-meta">
              <h3 class="review-author-name">${author}</h3>
              <span class="review-author-sub">${subtitle}</span>
            </div>
          </div>
          ${googleGIconSvg}
        </div>
        <div class="review-rating-meta">
          <span class="review-stars" aria-label="${review.stars || 5} out of 5 stars">${starsHtml}</span>
          <span class="review-date">${dateText}</span>
          ${review.isNew ? '<span class="review-new-pill">NEW</span>' : ''}
        </div>
        <div class="review-body">
          ${textHtml}
        </div>
        ${tagsHtml}
      `;

      const readMoreBtn = card.querySelector('.review-read-more-btn');
      if (readMoreBtn) {
        const textEl = card.querySelector('.review-text');
        readMoreBtn.addEventListener('click', () => {
          const expanded = !textEl.classList.contains('is-clamped');
          textEl.classList.toggle('is-clamped', expanded);
          readMoreBtn.textContent = expanded ? 'Read more' : 'Show less';
          readMoreBtn.setAttribute('aria-expanded', String(!expanded));
        });
      }

      return card;
    };

    const renderReviews = () => {
      const filtered = getFilteredReviews();
      const total = filtered.length;
      const shown = Math.min(visibleCount, total);

      reviewsGrid.innerHTML = '';
      filtered.slice(0, shown).forEach((review, idx) => {
        reviewsGrid.appendChild(createReviewCard(review, idx));
      });

      if (reviewsShowingText) {
        reviewsShowingText.textContent = `Showing ${shown} of ${total} Google reviews`;
      }

      const initialSize = getInitialBatchSize();
      const hasMore = shown < total;

      if (loadMoreBtn) {
        loadMoreBtn.style.display = hasMore ? 'inline-flex' : 'none';
        const remaining = total - shown;
        const nextChunk = Math.min(LOAD_MORE_STEP, remaining);
        loadMoreBtn.textContent = `Load ${nextChunk} More`;
      }

      if (showAllBtn) {
        showAllBtn.style.display = hasMore ? 'inline-flex' : 'none';
        showAllBtn.textContent = `Show All ${total} Reviews`;
      }

      if (collapseBtn) {
        collapseBtn.style.display = shown > initialSize ? 'inline-flex' : 'none';
      }
    };

    if (reviewsFilters) {
      reviewsFilters.querySelectorAll('.review-filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          activeFilter = btn.getAttribute('data-filter') || 'all';
          visibleCount = getInitialBatchSize();

          reviewsFilters.querySelectorAll('.review-filter-btn').forEach(b => {
            const isSelected = b === btn;
            b.classList.toggle('active', isSelected);
            b.setAttribute('aria-selected', String(isSelected));
          });

          renderReviews();
        });
      });
    }

    if (loadMoreBtn) {
      loadMoreBtn.addEventListener('click', () => {
        visibleCount += LOAD_MORE_STEP;
        renderReviews();
      });
    }

    if (showAllBtn) {
      showAllBtn.addEventListener('click', () => {
        visibleCount = getFilteredReviews().length;
        renderReviews();
      });
    }

    if (collapseBtn) {
      collapseBtn.addEventListener('click', () => {
        visibleCount = getInitialBatchSize();
        renderReviews();
        const reviewsSection = document.getElementById('reviews');
        if (reviewsSection) {
          reviewsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    }

    renderReviews();
  }
});
